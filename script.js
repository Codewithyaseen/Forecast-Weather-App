const ApiKey = "7e89626d66ec40f0e76bb5111d045b6a";
const user_input = document.querySelector(".search-input");
const search_btn = document.querySelector(".search-btn");
const error = document.querySelector(".error");
const weather_info = document.querySelector(".weather-info");
const searching_weather = document.querySelector(".searching-weather");

function handleSearch() {
    const city = user_input.value.trim();
    if (!city) return;
    console.log(city);
    UpdateWeather(city);
    user_input.value = "";
}

search_btn.addEventListener("click", handleSearch);

user_input.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
        handleSearch();
    }
});

async function UpdateWeather(city) {
    try {
        const weatherdata = await getfetchdata("weather", city);
        if (weatherdata.cod != 200) {
            showDisplayerror();
            return;
        }

        showdisplayweather();
        console.log(weatherdata);
        updateCurrentWeatherUI(weatherdata);

        const forecastdata = await getfetchdata("forecast", city);
        console.log(forecastdata.list);
        updateForecastBoxes(forecastdata);
    } catch (err) {
        console.error("Failed to fetch weather:", err);
        showDisplayerror();
    }
}
async function getfetchdata(endpoint, city) {
    const ApiUrl = `https://api.openweathermap.org/data/2.5/${endpoint}?q=${encodeURIComponent(city)}&units=metric&appid=${ApiKey}`;
    const response = await fetch(ApiUrl);
    return response.json();
}

function getUpcomingForecast(list, todayDate, limit = 4) {
    const upcoming = list.filter((item) => !item.dt_txt.startsWith(todayDate));
    const noonItems = upcoming.filter((item) => item.dt_txt.includes("12:00:00"));
    return [...noonItems, ...upcoming].slice(0, limit);
}

function updateSingleBox(box, item) {
    const dateEl = box.querySelector(".date-detail");
    const imgEl = box.querySelector("img");
    const tempEl = box.querySelector(".centi-2");

    if (dateEl) dateEl.textContent = formatDate(item.dt);
    if (tempEl) tempEl.textContent = `${Math.round(item.main.temp)} °C`;
    if (imgEl && item.weather?.[0]) {
        imgEl.src = getWeatherIcon(item.weather[0].icon);
        imgEl.alt = item.weather[0].description || "Forecast weather";
    }
}

function updateForecastBoxes(forecastData) {
    const boxes = document.querySelectorAll(".incoming-weather-chances .box");
    if (!forecastData?.list?.length || boxes.length === 0) return;

    const todayDate = forecastData.list[0].dt_txt.split(" ")[0];
    const selectedItems = getUpcomingForecast(forecastData.list, todayDate, boxes.length);

    boxes.forEach((box, index) => {
        if (selectedItems[index]) {
            updateSingleBox(box, selectedItems[index]);
        }
    });
}

function updateCurrentWeatherUI(weatherdata) {
    document.querySelector(".city-name").innerHTML = weatherdata.name;
    document.querySelector(".date").innerHTML = formatDate(weatherdata.dt);
    document.querySelector(".weather-situation").innerHTML = weatherdata.weather[0].description;
    document.querySelector(".centigrade").innerHTML = Math.round(weatherdata.main.temp) + "°C";
    document.querySelector(".mili-second").innerHTML = Math.round(weatherdata.wind.speed) + "KM/H";
    document.querySelector(".percent").innerHTML = weatherdata.main.humidity + "%";
    document.querySelector(".weather-img").src = getWeatherIcon(weatherdata.weather[0].icon);
}


function showDisplayerror() {
    error.style.display = "block";
    searching_weather.style.display = "none";
    weather_info.style.display = "none";
}

function showdisplayweather() {
    error.style.display = "none";
    searching_weather.style.display = "none";
    weather_info.style.display = "block";
}

function formatDate(unixSeconds) {
    const date = new Date(unixSeconds * 1000); 
    return date.toLocaleDateString("en-GB", {
        weekday: "short", // e.g  Mon, Tue
        day: "numeric",   // e.g 24
        month: "short"    // e.g Nov
    });
}

function getWeatherIcon(iconCode) {
    return `https://openweathermap.org/img/wn/${iconCode}@2x.png`;
}