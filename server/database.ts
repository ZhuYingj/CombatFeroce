import express = require('express');
import { Db, MongoClient } from 'mongodb';
const cors = require('cors');

const DATABASE_CONNECTION_STRING: string = 'mongodb+srv://nb9:ClLXEGGnUQaU5MLz@cluster0.hxslf.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0';
const DATABASE_NAME: string = 'LOG2990';
const GAME_LIST_NAME = 'GAMES';
const PORT = 3000;

const corsOptions = {
    origin: '*', 
    methods: ['GET', 'POST', 'DELETE'], 
    allowedHeaders: ['Content-Type'], 
  };
  
class DatabaseService {
    private app = express();
    private database: Db | null = null;

    constructor() {
        this.app.use(cors(corsOptions));
        this.app.use(express.json());
    }

    

    async connect() {
        try {
            const client = await MongoClient.connect(DATABASE_CONNECTION_STRING);
            this.database = client.db(DATABASE_NAME);
            console.log(`Connected to MongoDB: ${DATABASE_NAME}`);
        } catch (error) {
            console.error('Failed to connect to MongoDB:', error);
            return;
        }

        if (this.database) {
            const gameList = await this.database.collection(GAME_LIST_NAME).find().toArray();
            for (const game of gameList) {
                console.log(game.name);
            }

            this.app.get('/games', async (req, res) => {
                try {
                    const gameList = await this.database!.collection(GAME_LIST_NAME).find().toArray();
                    console.log(gameList);
                    res.json(gameList);
                } catch (error) {
                    console.log(error);
                    res.status(500).json({ message: 'Error fetching games', error });
                }
            });

            this.app.post('/games', async (req, res) => {
                const newGame = req.body;
                try {
                    const result = await this.database!.collection(GAME_LIST_NAME).insertOne(newGame);
                    res.status(201).send(result); // Return the created game
                } catch (error) {
                    console.error('Error adding game:', error);
                    res.status(500).json({ message: 'Error adding game', error });
                }
            });
            this.app.delete('/games/:id', async (req, res) => {
                const gameId = req.params.id;
                try {
                    const result = await this.database!.collection(GAME_LIST_NAME).deleteOne({ _id: new Object(gameId) });
                    if (result.deletedCount === 1) {
                        res.json({ message: 'Game deleted successfully' });
                    } else {
                        res.status(404).json({ message: 'Game not found' });
                    }
                } catch (error) {
                    console.error('Error deleting game:', error);
                    res.status(500).json({ message: 'Error deleting game', error });
                }
            });

            this.startServer();
        }
    }

    private startServer() {
        this.app.listen(PORT, () => {
            console.log(`Server running on http://localhost:${PORT}`);
        });
    }
}

const databaseService = new DatabaseService();
databaseService.connect();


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
