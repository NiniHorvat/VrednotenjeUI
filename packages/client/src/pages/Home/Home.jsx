import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Home.css";

export default function PilotDashboard() {
  const [location, setLocation] = useState({ latitude: null, longitude: null });
  const [forecast, setForecast] = useState([]);
  const [city, setCity] = useState(null);
  const [airports, setAirports] = useState([]);
  const [searchResults, setSearchResults] = useState([]);
  const [obstacles, setObstacles] = useState([]);
  const [hotspots, setHotspots] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");

  const weatherApiKey =
    "fcb66cb9ac37e48bcddaa734b0097891" ||
    process.env.REACT_APP_OPENWEATHER_API_KEY;
  const openaipApiKey =
    "fae6a208acdd0823f05dbdddc5ec688e" || process.env.REACT_APP_OPENAIP_API_KEY;

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;

          // Weather
          fetch(
            `https://api.openweathermap.org/data/2.5/forecast?lat=${latitude}&lon=${longitude}&units=metric&appid=${weatherApiKey}`
          )
            .then((res) => res.json())
            .then((data) => {
              if (data.cod === "200") {
                setForecast(data.list);
                setCity(data.city);
              }
            });

          // Nearby Airports
          fetch(
            `https://api.core.openaip.net/api/airports?apiKey=${openaipApiKey}&pos=${latitude},${longitude}&dist=70000&limit=5&page=1`
          )
            .then((res) => res.json())
            .then((data) => setAirports(data.items || []));

          // Obstacles
          fetch(
            `https://api.core.openaip.net/api/obstacles?apiKey=${openaipApiKey}&pos=${latitude},${longitude}&dist=70000&limit=5&page=1`
          )
            .then((res) => res.json())
            .then((data) => setObstacles(data.items || []));

          // Hotspots
          fetch(
            `https://api.core.openaip.net/api/hotspots?apiKey=${openaipApiKey}&pos=${latitude},${longitude}&dist=70000&limit=5&page=1`
          )
            .then((res) => res.json())
            .then((data) => setHotspots(data.items || []));
        },
        (error) => {
          console.error("Geolocation error:", error.message);
        },

        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
      );
    }
  }, []);

  const handleSearch = React.useCallback(
    (queryOverride) => {
      const query = String(queryOverride ?? searchQuery).trim();
      if (!query) return;

      const searchUrl = `https://api.core.openaip.net/api/airports?apiKey=${openaipApiKey}&search=${encodeURIComponent(
        query
      )}&limit=5&page=1`;

      fetch(searchUrl)
        .then((res) => res.json())
        .then((data) => {
          if (data.items) {
            setSearchResults(data.items);
          }
        })
        .catch((err) => {
          console.error("Error searching airports:", err);
        });
    },
    [searchQuery, openaipApiKey]
  );

  const nextHours = forecast.slice(0, 3);
  const daily = forecast.filter(
    (entry) => new Date(entry.dt_txt).getHours() === 12
  );
  const [isListening, setIsListening] = useState(false);

  const startListening = React.useCallback(() => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("Speech recognition is not supported in your browser.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "en-US"; // or "sl-SI"
    recognition.interimResults = true;
    recognition.continuous = false;
    recognition.maxAlternatives = 1;

    let finalTranscript = "";

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onresult = (event) => {
      const transcript = Array.from(event.results)
        .map((res) => res[0].transcript)
        .join("");
      setSearchQuery(transcript);
      finalTranscript = transcript;
    };

    recognition.onerror = (event) => {
      console.error("Speech recognition error:", event.error);
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
      if (finalTranscript.trim()) {
        setSearchQuery(finalTranscript);
        handleSearch(finalTranscript);
      }
    };

    recognition.start();
  }, [handleSearch]);
  const navigate = useNavigate();

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!e.altKey) return;

      switch (e.key.toLowerCase()) {
        case "e":
          e.preventDefault();
          navigate("/events");
          break;
        case "n":
          e.preventDefault();
          navigate("/events/new");
          break;
        case "d":
          e.preventDefault();
          navigate("/dnevnik");
          break;
        case "f":
          e.preventDefault();
          navigate("/add-flight");
          break;
        case "r":
          e.preventDefault();
          navigate("/reserve");
          break;
        case "m":
          e.preventDefault();
          navigate("/my-reservations");
          break;
        case "v":
          e.preventDefault();
          startListening(); // Now correctly scoped
          break;
        default:
          break;
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [navigate, startListening]);

  const handleAirportClick = async (airportName) => {
    try {
      const res = await fetch(
        `http://localhost:5000/airports/check?name=${encodeURIComponent(
          airportName
        )}`
      );
      const data = await res.json();

      if (data.exists && data.id) {
        navigate(`/reserve?airportId=${data.id}`);
      } else {
        alert("To letališče ni v našem sistemu.");
      }
    } catch (err) {
      alert("Napaka pri preverjanju letališča.");
    }
  };

  return (
    <div className="wrapper">
      <div className="dashboard">
        <div className="weather-section">
          <h2>
            Weather Forecast {city && `for ${city.name}, ${city.country}`}
          </h2>

          <div className="next-3h-forecast">
            {nextHours.map((entry) => (
              <div key={entry.dt} className="forecast-card large">
                <strong>{new Date(entry.dt_txt).toLocaleString()}</strong>
                <img
                  src={`https://openweathermap.org/img/wn/${entry.weather[0].icon}@2x.png`}
                  alt={entry.weather[0].description}
                />
                <p>{entry.weather[0].main}</p>
                <p>{entry.main.temp.toFixed(1)} °C</p>
                <p>Feels like: {entry.main.feels_like.toFixed(1)} °C</p>
                <p>Humidity: {entry.main.humidity}%</p>
                <p>Wind: {entry.wind.speed} m/s</p>
              </div>
            ))}
          </div>

          <div className="daily-forecast">
            {daily.map((entry) => (
              <div key={entry.dt} className="forecast-card small">
                <strong>{new Date(entry.dt_txt).toLocaleDateString()}</strong>
                <img
                  src={`https://openweathermap.org/img/wn/${entry.weather[0].icon}@2x.png`}
                  alt={entry.weather[0].description}
                />
                <p>{entry.weather[0].main}</p>
                <p>{entry.main.temp.toFixed(1)} °C</p>
              </div>
            ))}
          </div>
        </div>

        <div className="bottom-section">
          <div className="left-panel">
            <h3>Nearby Airports</h3>
            <ul>
              {airports.map((airport) => {
                const elevationStr = airport.elevation?.value
                  ? `${airport.elevation.value} m`
                  : "Elevation unknown";
                const freq = airport.frequencies?.[0]?.value
                  ? `${airport.frequencies[0].value} MHz`
                  : "No freq";
                return (
                  <li
                    className="tabs"
                    key={airport._id}
                    style={{ cursor: "pointer" }}
                    onClick={() => handleAirportClick(airport.name)}
                  >
                    <strong>{airport.name}</strong>
                    {airport.icaoCode && <span> ({airport.icaoCode})</span>}
                    <div className="airport-meta">
                      Elevation: {elevationStr}
                      <br />
                      Freq: {freq}
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="center-panel">
            <h3>Search Airport by City</h3>

            <div className="search-input-wrapper">
              <div className="search-input-container">
                <input
                  type="text"
                  className={`search-input ${isListening ? "listening" : ""}`}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleSearch();
                  }}
                  placeholder={isListening ? "Listening..." : "Enter city name"}
                />
                <button
                  className={`mic-button ${isListening ? "listening" : ""}`}
                  onClick={startListening}
                  title="Speak airport name"
                >
                  🎤
                </button>
              </div>
            </div>

            <ul className="search-results">
              {searchResults.map((airport) => {
                const elevationStr = airport.elevation?.value
                  ? `${airport.elevation.value} m`
                  : "Elevation unknown";
                const freq = airport.frequencies?.[0]?.value
                  ? `${airport.frequencies[0].value} MHz`
                  : "No freq";
                return (
                  <li
                    className="tabs airport-item"
                    key={airport._id}
                    onClick={() => handleAirportClick(airport.name)}
                  >
                    <strong>{airport.name}</strong>
                    {airport.icaoCode && <span> ({airport.icaoCode})</span>}
                    <div className="airport-meta">
                      Elevation: {elevationStr}
                      <br />
                      Freq: {freq}
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="right-panel">
            <h3>Obstacles & Hotspots</h3>
            <h4>Obstacles</h4>
            <ul>
              {obstacles.map((item) => (
                <li key={item.id}>{item.name || "Unnamed obstacle"}</li>
              ))}
            </ul>
            <h4>Hotspots</h4>
            <ul>
              {hotspots.map((item) => (
                <li key={item.id}>{item.name || "Unnamed hotspot"}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className="quick-access-box">
        <h3>Quick Access</h3>
        <p>
          Use <strong>ALT</strong> + key for quick navigation:
        </p>
        <ul>
          <li>
            <strong>ALT + E</strong> → Dogodki
          </li>
          <li>
            <strong>ALT + N</strong> → Dodaj dogodek
          </li>
          <li>
            <strong>ALT + F</strong> → Dodaj let
          </li>
          <li>
            <strong>ALT + D</strong> → Dnevnik letov
          </li>
          <li>
            <strong>ALT + R</strong> → Rezerviraj letalo
          </li>
          <li>
            <strong>ALT + M</strong> → Moje rezervacije
          </li>
          <li>
            <strong>ALT + V</strong> → Glasovno iskanje letališča
          </li>
        </ul>
      </div>
    </div>
  );
}
