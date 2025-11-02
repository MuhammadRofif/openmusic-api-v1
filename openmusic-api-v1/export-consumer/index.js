const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, "../.env") });

const amqp = require("amqplib");
const nodemailer = require("nodemailer");
const { Pool } = require("pg");

const RABBIT = process.env.RABBITMQ_SERVER;
const QUEUE = "export:playlists";

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT),
  secure: Number(process.env.SMTP_PORT) === 465,
  auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD },
});

const pool = new Pool({
  host: process.env.PGHOST,
  port: Number(process.env.PGPORT),
  database: process.env.PGDATABASE,
  user: String(process.env.PGUSER),
  password: String(process.env.PGPASSWORD),
});

async function getPayload(playlistId) {
  const client = await pool.connect();
  try {
    const p = await client.query("SELECT id, name FROM playlists WHERE id=$1", [
      playlistId,
    ]);
    if (!p.rowCount) throw new Error("Playlist not found");

    const s = await client.query(
      `SELECT s.id, s.title, s.performer
       FROM playlist_songs ps JOIN songs s ON s.id = ps.song_id
       WHERE ps.playlist_id=$1`,
      [playlistId]
    );

    return {
      playlist: { id: p.rows[0].id, name: p.rows[0].name, songs: s.rows },
    };
  } finally {
    client.release();
  }
}

(async () => {
  const conn = await amqp.connect(RABBIT);
  const ch = await conn.createChannel();
  await ch.assertQueue(QUEUE, { durable: true });

  console.log(" [*] Waiting messages on", QUEUE);
  ch.consume(QUEUE, async (msg) => {
    const raw = msg.content.toString();
    console.log(" [>] Raw message:", raw);

    let data;
    try {
      data = JSON.parse(raw);
    } catch (err) {
      console.error(" [!] Invalid message JSON. Acking and dropping.", err);
      ch.ack(msg);
      return;
    }

    const { targetEmail, playlistId } = data;
    console.log(" [*] Processing export request:", { targetEmail, playlistId });

    try {
      const payload = await getPayload(playlistId);

      await transporter.sendMail({
        from: `"OpenMusic" <${process.env.SMTP_USER}>`,
        to: targetEmail,
        subject: `Export Playlist ${payload.playlist.name}`,
        text: JSON.stringify(payload, null, 2),
      });

      ch.ack(msg);
      console.log(" [✓] Export success sent to", targetEmail);
    } catch (e) {
      if (e && e.message === "Playlist not found") {
        console.warn(
          " [!] Playlist not found. Acking message to avoid requeue."
        );
        ch.ack(msg);
        return;
      }

      console.error(" [!] Export failed (will requeue):", e);
      try {
        ch.nack(msg, false, true);
      } catch (ackErr) {
        console.error(" [!] Failed to nack message:", ackErr);
      }
    }
  });
})();
