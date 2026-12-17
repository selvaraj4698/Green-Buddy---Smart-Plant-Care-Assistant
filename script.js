let plants = JSON.parse(localStorage.getItem("plants")) || [];
let plantlist = document.getElementById("plantcard");
let submitbtn = document.getElementById("submitbtn");
let canceleditbtn = document.getElementById("canceleditbtn");
let editplant = null;

let addform = document.getElementById("addform");
let plantname = document.getElementById("plantname");
let planttype = document.getElementById("planttype");
let plantimage = document.getElementById("plantimage");
let wateringdays = document.getElementById("waterdays");
let totalplants = document.getElementById("totalplants");

function gettodaydate(){
	let today= new Date();

	let year = today.getFullYear();
    let month = String(today.getMonth() + 1).padStart(2, "0");
    let day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

addform.addEventListener("submit", function(add){
	add.preventDefault();

	let name = plantname.value.trim();
	let type = planttype.value.trim();
	let days = Number(wateringdays.value);
	let image = plantimage.value.trim();

	if(!name || !type || !image || days<=0){
		alert("Please enter valid plant details.");
		return;
	}
	if(editplant===null){
		let plant = {
			id:Date.now(),
			plantname:name,
			planttype:type,
			plantimage:image,
			waterdays:days,
			lastwatered: gettodaydate()
		};
		plants.push(plant);
	}else{
		let plant = plants.find(item=>item.id===editplant);
		if(plant){
			plant.plantname=name;
			plant.planttype=type;
			plant.plantimage=image;
			plant.waterdays=days;
		}
		editplant=null;
		submitbtn.innerText = "Save Plant";
		canceleditbtn.hidden = true;
	}
	localStorage.setItem("plants",JSON.stringify(plants));
	displayplants();
	addform.reset();
})

function displayplants(){
	plantlist.innerHTML="";
	if(plants.length===0){
	plantlist.innerHTML="No Plants Added Yet"
	}
	plants.forEach((item)=>{

		plantlist.innerHTML+=`<div class="cards">
			<img src="${item.plantimage}" alt="${item.plantname}">
			<h3>Name: ${item.plantname}</h3>
			<p>Type: ${item.planttype}</p>
			<p>Water every: ${item.waterdays}</p>
			<p>Last watered: ${item.lastwatered || "Not recorded"}</p>
			<p>Next watering: ${nextwaterdate(item) || "Not recorded"}</p>
			<p>Watering status: ${wateringstatus(item)}</p>
			<button onclick="markaswatered(${item.id})">💧 Mark as Watered</button>
			<button onclick="editplants(${item.id})">Edit</button>
			<button onclick="deleteplant(${item.id})">Delete</button>
		</div>`	
	});
	localStorage.setItem("plants",JSON.stringify(plants));
	totalplants.innerText=plants.length;
	displaywateringdashboard();
}

function displaywateringdashboard(){
	let today = gettodaydate();

	let wateredtoday = plants.filter(plant=>plant.lastwatered===today).length;
	let duetoday = plants.filter(plant=>nextwaterdate(plant)===today).length;
	let overdue = plants.filter(plant=>nextwaterdate(plant)<today).length;
	let total = plants.length;

	    document.getElementById("wateringstats").innerHTML = `
        <div class="statcard">
            <h3>Total Plants</h3>
            <h2>${total}</h2>
        </div>

        <div class="statcard">
            <h3>Watered Today</h3>
            <h2>${wateredtoday}</h2>
        </div>

        <div class="statcard">
            <h3>Due Today</h3>
            <h2>${duetoday}</h2>
        </div>

        <div class="statcard">
            <h3>Overdue</h3>
            <h2>${overdue}</h2>
        </div>`;

    let schedule = document.getElementById("wateringschedule");
    let wateringplants = plants.filter((item) => {
        return nextwaterdate(item) <= today;
    });

    if (wateringplants.length === 0) {
        schedule.innerHTML = `
            <p>Great! No plants need watering today.</p>`;
    }
    else {
        schedule.innerHTML = "";
        wateringplants.forEach((item) => {
            schedule.innerHTML += `
                <div class="wateringitem">
                    <h3>${item.plantname}</h3>
                    <p>Plant Type: ${item.planttype}</p>
                    <p>Next Watering: ${nextwaterdate(item)}</p>
                    <p>Status: ${wateringstatus(item)}</p>
                    <button onclick="markaswatered(${item.id})">
                        💧 Mark as Watered
                    </button>
                </div>`;
        });
    }
}

function editplants(id){
	let plant=plants.find(plant=>plant.id===id);
	if(!plant)return;

	plantname.value=plant.plantname;
	planttype.value=plant.planttype;
	plantimage.value=plant.plantimage;
	wateringdays.value=plant.waterdays;

	editplant=id;
	submitbtn.innerText="Update Plant";
	canceleditbtn.hidden = false;
	localStorage.setItem("plants",JSON.stringify(plants));
}

function deleteplant(id){
	let remove = confirm("Are you sure you want to delete the plant.");
	if(remove){
		plants = plants.filter(plant=>plant.id!==id);
	}
	localStorage.setItem("plants",JSON.stringify(plants));
	displayplants();
	totalplants.innerText=plants.length;
}

canceleditbtn.addEventListener("click",function(){
	editplant=null;
	addform.reset();
	submitbtn.innerText="Save Plant";
	canceleditbtn.hidden=true;
})

function markaswatered(id){
	let plant=plants.find(plant=>plant.id===id);
	if(plant){
		plant.lastwatered = gettodaydate();
	}
	localStorage.setItem("plants",JSON.stringify(plants));
	displayplants()
}

function nextwaterdate(plant){
	let nextwatereddate = new Date(plant.lastwatered+"T00:00:00");
	nextwatereddate.setDate(nextwatereddate.getDate()+Number(plant.waterdays));
	let year = nextwatereddate.getFullYear();
	let month = String(nextwatereddate.getMonth()+1).padStart(2,"0");
	let day= String(nextwatereddate.getDate()).padStart(2,"0");
	return `${year}-${month}-${day}`;
}

function wateringstatus(plant){
	if (!plant.lastwatered) {
        return "Watering date not recorded.";
    }

    let today = gettodaydate();

    let nextdate = nextwaterdate(plant);
	if(nextdate<today){
		return "⚠Overdue - Water now"
	}
	else if(nextdate===today){
		return "💦 Watering due today"
	}else{
		return "✅ Not Due Yet"
	}
}

function getweathercondition(code) {

    if (code === 0) {
        return "☀️ Clear Sky";
    }
    else if (code === 1 || code === 2) {
        return "🌤️ Mainly Clear / Partly Cloudy";
    }
    else if (code === 3) {
        return "☁️ Overcast";
    }
    else if ([45, 48].includes(code)) {
        return "🌫️ Fog";
    }
    else if ([51, 53, 55, 56, 57].includes(code)) {
        return "🌦️ Drizzle";
    }
    else if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) {
        return "🌧️ Rain";
    }
    else if ([71, 73, 75, 77, 85, 86].includes(code)) {
        return "❄️ Snow";
    }
    else if ([95, 96, 99].includes(code)) {
        return "⛈️ Thunderstorm";
    }
    else {
        return "Unknown Weather";
    }
}

let weatherbtn = document.getElementById("weatherbtn");
let weatherinfo = document.getElementById('weatherinfo');
let cityinput = document.getElementById('cityinput');

async function getweather(){
	let city = cityinput.value.trim();
	console.log(city)
	if(!city){
		alert('Please enter your city details.');
		return;
	}
	weatherinfo.innerHTML="Loading Weather....";
	try{

		// 1: get city coordinates
		let geourl =`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en`;
		let georesponse = await fetch(geourl);
		if (!georesponse.ok) {
            throw new Error("Location request failed");
        }

        let geodata = await georesponse.json();

        if(!geodata.results || geodata.results.length===0){
        	throw new Error("City not found");
        }
        let latitude = geodata.results[0].latitude;
        let longitude = geodata.results[0].longitude;

        let cityname = geodata.results[0].name;

        // 2: get weather datas

        let weatherurl=`https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&timezone=auto`
		let weatherresponse=await fetch(weatherurl);
		if (!weatherresponse.ok) {
            throw new Error("Weather request failed");
        }

        let weatherdata = await weatherresponse.json();
        console.log(weatherdata)

        // 3:current weather

        let current = weatherdata.current;

        // 4:display weather

        weatherinfo.innerHTML = `
            <h3>${cityname}</h3>
            <p>Temperature: ${current.temperature_2m} °C</p>
            <p>Feels Like: ${current.apparent_temperature} °C</p>
            <p>Humidity: ${current.relative_humidity_2m}%</p>
            <p>Wind Speed: ${current.wind_speed_10m} km/h</p>
            <p>Condition: ${getweathercondition(current.weather_code)}</p>
        `;

       
		let recommendation = plantrecommendation(
		    current.temperature_2m,
		    current.weather_code
		);

		document.getElementById('suggestions').innerHTML = 

		   `<div class="suggestion-group">
		        <h3>🌡️ Temperature Recommendations</h3>
		        ${recommendation.temperature.map((item) => {
		            return `<p>${item}</p>`;
		        }).join("")}
		    </div>

		    <div class="suggestion-group">
		        <h3>🌧️ Rain & Weather Recommendations</h3>
		        ${recommendation.rain.map((item) => {
		            return `<p>${item}</p>`;
		        }).join("")}
		    </div>

		    <div class="suggestion-group">
		        <h3>🌿 General Plant Care</h3>
		        ${recommendation.general.map((item) => {
		            return `<p>${item}</p>`;
		        }).join("")}
		    </div>`;
		}catch (error){
			weatherinfo.innerHTML = error.message;
		}
}


function plantrecommendation(temperature, weatherCode) {

    let temperaturesuggestions = [];
    let rainsuggestions = [];
    let generalsuggestions = [];

    // Temperature based Suggestions
    if (temperature >= 35) {
        temperaturesuggestions.push(
            "High Temperature Alert: Monitor soil moisture regularly to prevent dehydration and heat stress."
        );
        temperaturesuggestions.push(
            "Indoor Plants: Maintain indoor humidity and avoid direct afternoon sunlight."
        );
        temperaturesuggestions.push(
            "Outdoor Plants: Provide partial shade to protect plants from excessive heat."
        );
    }

    else if (temperature <= 15) {
        temperaturesuggestions.push(
            "Low Temperature Alert: Protect temperature-sensitive plants from cold stress."
        );
        temperaturesuggestions.push(
            "Indoor Plants: Keep plants away from cold drafts and air conditioners."
        );
        temperaturesuggestions.push(
            "Outdoor Plants: Use protective covers to minimize exposure to low temperatures."
        );
    }

    else {
        temperaturesuggestions.push(
            "Favourable Temperature: Current conditions are suitable for regular plant maintenance."
        );
        temperaturesuggestions.push(
            "Indoor Plants: Maintain proper air circulation and provide indirect sunlight."
        );
        temperaturesuggestions.push(
            "Outdoor Plants: Ensure sufficient sunlight exposure and healthy soil conditions."
        );
    }

    // Rain based Suggestions
    if ([61, 63, 65, 80, 81, 82, 95, 96, 99].includes(weatherCode)) {
        rainsuggestions.push(
            "Rainfall Alert: Avoid unnecessary watering and monitor soil moisture."
        );
        rainsuggestions.push(
            "Indoor Plants: Protect plants from excess rainwater and maintain proper drainage."
        );
        rainsuggestions.push(
            "Outdoor Plants: Ensure proper drainage to prevent waterlogging and root damage."
        );
    }

    else if (weatherCode === 0 || weatherCode === 1 || weatherCode === 2) {
        rainsuggestions.push(
            "Clear Weather: Monitor soil moisture and maintain an appropriate watering schedule."
        );
        rainsuggestions.push(
            "Indoor Plants: Position plants near windows to receive sufficient indirect natural light."
        );
        rainsuggestions.push(
            "Outdoor Plants: Prefer early morning watering to minimize evaporation."
        );
    }

    else {
        rainsuggestions.push(
            "Weather Update: Monitor changing weather conditions and adjust plant care accordingly."
        );
        rainsuggestions.push(
            "Indoor Plants: Inspect leaves regularly for discoloration and pest activity."
        );
        rainsuggestions.push(
            "Outdoor Plants: Check plant health and remove damaged leaves when necessary."
        );
    }

    // General Plant Care Suggestions

    generalsuggestions.push(
        "Pruning: Remove dead, damaged and yellowing leaves to encourage healthy growth."
    );
    generalsuggestions.push(
        "Water Management: Check soil moisture before watering to prevent overwatering."
    );
    generalsuggestions.push(
        "Soil Nutrition: Apply suitable organic fertilizers to support healthy plant development."
    );
    generalsuggestions.push(
        "Pest Management: Inspect plants regularly and take appropriate measures against pest infestations."
    );
    generalsuggestions.push(
        "Plant Maintenance: Clean leaves periodically and maintain healthy growing conditions."
    );

    return {
        temperature: temperaturesuggestions,
        rain: rainsuggestions,
        general: generalsuggestions
    };

}


displayplants();