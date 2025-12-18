import { useState, useEffect } from 'react'
import './App.css'

function App() {
  const [countries, setCountries] = useState([]);
  const [filteredCountries, setFilteredCountries] = useState([]);
  const [loading, setLoading] = useState(false);
  const [lastUpdated, setLastUpdated] = useState('Never');
  const [stats, setStats] = useState({
    avgTariff: '12.4%',
    totalCountries: '45',
    totalVolume: '$2.1B',
    highestTariff: '42.7%'
  });
  
  // Form state
  const [baseCountry, setBaseCountry] = useState('US');
  const [year, setYear] = useState('2022');
  const [category, setCategory] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  // Sample data structure
  const sampleCountries = [
    {
      name: "China",
      tariffRate: "19.3%",
      tradeVolume: "$690,600 million",
      categories: [
        { name: "Agricultural Products", rate: "15.6%" },
        { name: "Automotive", rate: "25%" },
        { name: "Electronics", rate: "11.4%" }
      ]
    },
    {
      name: "Canada",
      tariffRate: "0.1%",
      tradeVolume: "$718,900 million",
      categories: [
        { name: "Dairy Products", rate: "3.2%" },
        { name: "Textiles", rate: "0.5%" },
        { name: "Automotive", rate: "0%" }
      ]
    },
    {
      name: "Germany",
      tariffRate: "3.5%",
      tradeVolume: "$203,900 million",
      categories: [
        { name: "Automotive", rate: "10%" },
        { name: "Machinery", rate: "2.8%" },
        { name: "Chemicals", rate: "4.5%" }
      ]
    },
    {
      name: "Japan",
      tariffRate: "2.5%",
      tradeVolume: "$216,300 million",
      categories: [
        { name: "Agricultural Products", rate: "15.1%" },
        { name: "Automotive", rate: "0%" },
        { name: "Electronics", rate: "0.4%" }
      ]
    }
  ];

  // Update last updated timestamp
  const updateLastUpdated = () => {
    const now = new Date();
    setLastUpdated(now.toLocaleString());
  };

  // Refresh data function
  const refreshData = async () => {
    setLoading(true);
    
    const queryParams = `?base_country=${baseCountry}&year=${year}&category=${category}`;
    
    try {
      const response = await fetch(`http://127.0.0.1:5000/api/stats/summary${queryParams}`);
      
      if (!response.ok) {
        throw new Error(`HTTP error- status: ${response.status}`);
      }

      const data = await response.json();
      console.log('Received data: ', data);
      
      // Update the stat cards with real data
      setStats({
        avgTariff: data.avg_tariff_rate + '%',
        totalCountries: data.countries_tracked,
        totalVolume: '$' + data.total_trade_volume + 'B',
        highestTariff: data.highest_tariff_rate + '%'
      });
      
      updateLastUpdated();
    } catch (error) {
      console.error('Error: ', error);
      // Show sample data if API fails
      updateLastUpdated();
    } finally {
      setLoading(false);
    }
  };

  // Country tariff data function
  const countryTariffData = async () => {
    setLoading(true);
    
    let search = searchTerm.toLowerCase();
    
    if (search === "") {
      alert("No country specified; defaulting to all");
      search = 'wld';
    }
    
    const queryParams = `?base_country=${baseCountry}&year=${year}&category=all&search_term=${search}`;

    try {
      const response = await fetch(`http://127.0.0.1:5000/api/countries/tariffs${queryParams}`);

      if (!response.ok) {
        throw new Error(`HTTP error- status: ${response.status}`);
      }

      const data = await response.json();
      console.log('Received data: ', data);

      // Update the specific country card with new data
      // Note: You'll need to update your countries state to reflect this change
      // This is a simplified version - you may need to adjust based on your data structure
      
    } catch (error) {
      console.error('Error: ', error);
      updateLastUpdated();
    } finally {
      setLoading(false);
    }
  };

  // Handle search input
  useEffect(() => {
    if (searchTerm === '') {
      setFilteredCountries(countries);
    } else {
      const filtered = countries.filter(country =>
        country.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredCountries(filtered);
    }
  }, [searchTerm, countries]);

  // Initial load
  useEffect(() => {
    setCountries(sampleCountries);
    setFilteredCountries(sampleCountries);
    refreshData();
  }, []);

  return (
    <>
      <div className="header">
        <h1>TariffDash- Global Tariff Dashboard</h1>
        <p>Visualization of international trade tariffs and trade volumes</p>
      </div>
      
      <div className="dashboard">
        <div className="controls">
          <div className="control-group">
            <label htmlFor="base-country">Base Country</label>
            <select 
              id="base-country"
              value={baseCountry}
              onChange={(e) => setBaseCountry(e.target.value)}
            >
              <option value="US">United States</option>
              <option value="China">China</option>
              <option value="European Union">European Union</option>
              <option value="Japan">Japan</option>
            </select>
          </div>

          <div className="control-group">
            <label htmlFor="year">Year</label>
            <select 
              id="year"
              value={year}
              onChange={(e) => setYear(e.target.value)}
            >
              <option value="2022">2022</option>
              <option value="2021">2021</option>
              <option value="2020">2020</option>
            </select>
          </div>

          <div className="control-group">
            <label htmlFor="category">Category</label>
            <select 
              id="category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="all">All Categories</option>
              <option value="agricultural">Agricultural Products</option>
              <option value="automotive">Automotive</option>
              <option value="electronics">Electronics</option>
              <option value="textiles">Textiles</option>
            </select>
          </div>

          <div className="control-group">
            <label htmlFor="search">Search Country</label>
            <input 
              type="text" 
              id="search" 
              placeholder="Enter country name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          
          <button className="refresh-btn" onClick={refreshData}>Refresh Data</button>
          <button className="refresh-btn" onClick={countryTariffData}>Search for a Country</button>
        </div>

        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-value" id="avg-tariff">{stats.avgTariff}</div>
            <div className="stat-label">Average Tariff Rate</div>
          </div>
          <div className="stat-card">
            <div className="stat-value" id="total-countries">{stats.totalCountries}</div>
            <div className="stat-label">Countries Tracked</div>
          </div>
          <div className="stat-card">
            <div className="stat-value" id="total-volume">{stats.totalVolume}</div>
            <div className="stat-label">Total Trade Volume</div>
          </div>
          <div className="stat-card">
            <div className="stat-value" id="highest-tariff">{stats.highestTariff}</div>
            <div className="stat-label">Highest Tariff Rate</div>
          </div>
        </div>

        <div className="countries-grid" id="countries-container">
          {filteredCountries.map((country) => (
            <div key={country.name} className="country-card">
              <div className="country-header">
                <span className="country-name">{country.name}</span>
                <span className="tariff-rate" id={`tariff-rate-${country.name.toLowerCase()}`}>
                  {country.tariffRate}
                </span>
              </div>
              <div className="trade-volume" id={`trade-vol-${country.name.toLowerCase()}`}>
                Annual trade volume: {country.tradeVolume}
              </div>
              <div className="categories">
                <strong style={{ marginBottom: '0.5rem', display: 'block' }}>
                  Top Tariffed Categories:
                </strong>
                {country.categories.map((cat, index) => (
                  <div key={index} className="category">
                    <span className="category-name">{cat.name}</span>
                    <span className="category-rate">{cat.rate}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="loading" id="loading" style={{ display: loading ? 'block' : 'none' }}>
          Loading tariff data...
        </div>
        <div className="last-updated" id="last-updated">Last updated: {lastUpdated}</div>

        {/* adding a footer for contact info/socials */}
        <footer style={{ textAlign: 'center', color: 'white', fontSize: '0.9rem', marginTop: '2rem' }}>
          A project by <a href="https://www.linkedin.com/in/will-k-chen/" target="_blank" rel="noreferrer" style={{ color: '#cbd5e0' }}>Will Chen</a> &amp;
          <a href="https://www.linkedin.com/in/daiki-narimoto/" target="_blank" rel="noreferrer" style={{ color: '#cbd5e0' }}>Daiki Narimoto</a>
        </footer>
      </div> 
    </>
  )
}

export default App