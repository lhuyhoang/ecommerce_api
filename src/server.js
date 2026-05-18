import 'dotenv/config';
import createApp from './app.js';
import connectDB from './config/db.js';

const PORT = process.env.PORT || 5000;

const start = async () => {
  await connectDB();
  const app = await createApp();
  app.listen(PORT, () => {
    console.log(`\nServer running on http://localhost:${PORT}`);
    console.log(`Swagger UI:  http://localhost:${PORT}/api-docs`);
    console.log(`GraphQL:     http://localhost:${PORT}/graphql\n`);
  });
};

start();
