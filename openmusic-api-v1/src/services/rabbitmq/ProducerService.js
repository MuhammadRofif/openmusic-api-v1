const amqp = require('amqplib');
const config = require('../../utils/config');

const ProducerService = {
  async sendExportPlaylistMessage(queue, message) {
    const conn = await amqp.connect(config.rabbitMq.server);
    const ch = await conn.createChannel();
    await ch.assertQueue(queue, { durable: true });
    ch.sendToQueue(queue, Buffer.from(message));
    setTimeout(() => { ch.close(); conn.close(); }, 500);
  },
};

module.exports = ProducerService;
