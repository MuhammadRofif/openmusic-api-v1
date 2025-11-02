exports.up = (pgm) => {
  pgm.createTable('collaborations', {
    id: { type: 'VARCHAR(50)', primaryKey: true },
    playlist_id: { type: 'VARCHAR(50)', notNull: true },
    user_id: { type: 'VARCHAR(50)', notNull: true },
    created_at: { type: 'TIMESTAMP', notNull: true, default: pgm.func('CURRENT_TIMESTAMP') },
  });

  pgm.addConstraint('collaborations', 'fk_collab.playlist_id_playlists.id', {
    foreignKeys: { columns: 'playlist_id', references: 'playlists(id)', onDelete: 'CASCADE' },
  });
  pgm.addConstraint('collaborations', 'fk_collab.user_id_users.id', {
    foreignKeys: { columns: 'user_id', references: 'users(id)', onDelete: 'CASCADE' },
  });
  pgm.addConstraint('collaborations', 'unique_collab', { unique: ['playlist_id', 'user_id'] });
};
exports.down = (pgm) => { pgm.dropTable('collaborations'); };
