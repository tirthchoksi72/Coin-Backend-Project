// Import required modules
const axios = require('axios');
const mongoose = require('mongoose');
const cron = require('node-cron');
const express = require('express');
const dotenv = require('dotenv');
const { log } = require('console');

// Load environment variables
dotenv.config();

// Connect to MongoDB
mongoose.connect(process.env.DB_CONNECTION_STRING, {
  useNewUrlParser: true,
  useUnifiedTopology: true
}).then(() => console.log('MongoDB connected!')).catch(err => console.error(err));

// Define the schema and model for cryptocurrency data
const cryptoSchema = new mongoose.Schema({
  name: { type: String, required: true },
  currentPrice: { type: Number, required: true },
  marketCap: { type: Number, required: true },
  change24h: { type: Number, required: true },
  fetchedAt: { type: Date, default: Date.now }
});

const Crypto = mongoose.model('Crypto', cryptoSchema);

const fetchCryptoData = async () => {
    try {
      const coinIds = ['bitcoin', 'matic-network', 'ethereum'];
  
      for (const coin of coinIds) {
        console.log(`Fetching data for ${coin}...`);
        
        const res = await axios({
          method: 'get',
          url: `https://api.coingecko.com/api/v3/coins/${coin}`,
          headers: {
            accept: 'application/json',
            'x-cg-demo-api-key': process.env.API_KEY
          }
        });
  
        const data = res.data.market_data;
  
        const cryptoData = {
          name: coin,
          currentPrice: data.current_price.usd,
          marketCap: data.market_cap.usd,
          change24h: data.price_change_percentage_24h
        };
  
        const newCrypto = new Crypto(cryptoData);
        await newCrypto.save();
  
        console.log(`Data for ${coin} saved successfully!`);
      }
  
      console.log('All crypto data fetched and saved successfully!');
    } catch (error) {
      console.error('Error fetching crypto data:', error.message);
    }
};
  

// Schedule the job to run every 2 hours
const fetchCryptoDataWithInterval = async () => {
    try {
      await fetchCryptoData(); // Call the function to fetch and save data
      console.log('Waiting for 2 hours before fetching data again...');
      
      // Schedule the next execution after 2 hours (2 hours = 2 * 60 * 60 * 1000 milliseconds)
      setTimeout(fetchCryptoDataWithInterval, 2 * 60 * 60 * 1000);
    } catch (error) {
      console.error('Error in scheduled execution:', error.message);
      // Still schedule the next execution even if there is an error
      setTimeout(fetchCryptoDataWithInterval, 2 * 60 * 60 * 1000);
    }
  };
  
// Start the cycle
fetchCryptoDataWithInterval();
  


// Express server for optional API endpoints
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Stats endpoint
app.get('/stats', async (req, res) => {
    try {
      const { coin } = req.query;
      if (!coin) return res.status(400).json({ error: 'Coin query parameter is required' });
  
      const latestData = await Crypto.findOne({ name: coin }).sort({ fetchedAt: -1 });
      if (!latestData) return res.status(404).json({ error: 'No data found for the requested coin' });
  
      res.json({
        price: latestData.currentPrice,
        marketCap: latestData.marketCap,
        '24hChange': latestData.change24h
      });
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch stats' });
    }
  });
  
// Deviation endpoint
app.get('/deviation', async (req, res) => {
    try {
      const { coin } = req.query;
      if (!coin) return res.status(400).json({ error: 'Coin query parameter is required' });
  
      const records = await Crypto.find({ name: coin }).sort({ fetchedAt: -1 }).limit(100);
      if (records.length === 0) return res.status(404).json({ error: 'No records found for the requested coin' });
  
      const prices = records.map(record => record.currentPrice);
      
      
      const mean = prices.reduce((sum, price) => sum + price, 0) / prices.length;
      const variance = prices.reduce((sum, price) => sum + Math.pow(price - mean, 2), 0) / prices.length;
      const standardDeviation = Math.sqrt(variance);
  
      res.json({ standardDeviation: parseFloat(standardDeviation.toFixed(2)) });
    } catch (error) {
      res.status(500).json({ error: 'Failed to calculate standard deviation' });
    }
  });
  
  // Start the server
app.listen(PORT, () => console.log(`Server is running on port ${PORT}`));
  
