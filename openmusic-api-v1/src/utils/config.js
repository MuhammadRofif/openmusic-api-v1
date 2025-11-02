module.exports = {
  app: { host: process.env.HOST, port: process.env.PORT },
  jwt: {
    accessKey: process.env.ACCESS_TOKEN_KEY,
    accessAge: +process.env.ACCESS_TOKEN_AGE,
  },
  rabbitMq: { server: process.env.RABBITMQ_SERVER },
  redis: { host: process.env.REDIS_SERVER },
  smtp: {
    host: process.env.SMTP_HOST,
    port: +process.env.SMTP_PORT,
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASSWORD,
  },
};
