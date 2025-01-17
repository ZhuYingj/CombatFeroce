import express = require('express');
import { Db, MongoClient } from 'mongodb';

const app = express();
const PORT = 3000;

app.use(express.json());

const DATABASE_CONNECTION_STRING: string = 'mongodb+srv://nb9:ClLXEGGnUQaU5MLz@cluster0.hxslf.mongodb.net/';
const DATABASE_NAME: string = 'GAMES';

//let database:Db;

async function connect() {
    let database: Db;
    try {
        const client = await MongoClient.connect(DATABASE_CONNECTION_STRING);
        database = client.db(DATABASE_NAME);
        console.log(`Connected to MongoDB: ${DATABASE_NAME}`);
    } catch (error) {
        console.error('Failed to connect to MongoDB:', error);
    }
    const gameList = await database.collection(DATABASE_NAME).find().toArray();
    console.log(gameList)
    app.get('/games', async (req, res) => {
        try {
            const gameList = await database.collection(DATABASE_NAME).find().toArray();
            console.log(gameList);
        } catch (error) {
            console.log(error);
            res.status(500).json({ message: 'Error fetching games', error });
        }
    });

    app.listen(PORT, () => {
        console.log(`Server running on http://localhost:${PORT}`);
    });
}
connect();

// MongoClient.connect(DATABASE_CONNECTION_STRING, { useUnifiedTopology: true })
//   .then((client:MongoClient) => {
//     database = client.db(DATABASE_NAME);
//     console.log(`Connected to MongoDB: ${DATABASE_NAME}`);
//   })
//   .catch((error) => console.error('Failed to connect to MongoDB:', error));

//   app.get('/games', async (req, res) => {
//     try {
//       // Async operation or callback where res is not passed correctly
//       database.collection('GAMES').find().toArray((error, result) => {
//         if (error) {
//           res.status(500).json({ message: 'Error fetching games', error });
//         }
//       });
//     } catch (error) {
//       res.status(500).json({ message: 'Error fetching games', error });
//     }
//   });
//   // Start Server
//   app.listen(PORT, () => {
//   console.log(`Server running on http://localhost:${PORT}`);
// });
