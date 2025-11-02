exports.up = (pgm) => {
  pgm.createTable('playlist_song_activities', {
    id: { type: 'VARCHAR(50)', primaryKey: true },
    playlist_id: { type: 'VARCHAR(50)', notNull: true },
    song_id: { type: 'VARCHAR(50)', notNull: true },
    user_id: { type: 'VARCHAR(50)', notNull: true },
    action: { type: 'VARCHAR(10)', notNull: true },
    time: { type: 'TIMESTAMP', notNull: true, default: pgm.func('CURRENT_TIMESTAMP') },
  });

  pgm.addConstraint('playlist_song_activities', 'fk_act.playlist_id_playlists.id',
    { foreignKeys: { columns: 'playlist_id', references: 'playlists(id)', onDelete: 'CASCADE' } });
  pgm.addConstraint('playlist_song_activities', 'fk_act.song_id_songs.id',
    { foreignKeys: { columns: 'song_id', references: 'songs(id)', onDelete: 'CASCADE' } });
  pgm.addConstraint('playlist_song_activities', 'fk_act.user_id_users.id',
    { foreignKeys: { columns: 'user_id', references: 'users(id)', onDelete: 'CASCADE' } });
};
exports.down = (pgm) => { pgm.dropTable('playlist_song_activities'); };
