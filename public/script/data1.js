const firebaseConfig = {
  apiKey: "AIzaSyBVn18qGtv0ir75ZpMTr1xaDPhlN8CrFgQ",
  authDomain: "swabhum.firebaseapp.com",
  databaseURL: "https://swabhum-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "swabhum",
  storageBucket: "swabhum.firebasestorage.app",
  messagingSenderId: "397470657536",
  appId: "1:397470657536:web:83d8993556366d9e383ce5",
  measurementId: "G-JLXPYBV328"
};
 
firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.database();

function epochToJsDate(epochTime) {
  return new Date(epochTime * 1000);
}

function epochToDateTime(epochTime) {
  var epochDate = new Date(epochTime * 1000);
  var dateTime = epochDate.getFullYear() + "/" +
    ("00" + (epochDate.getMonth() + 1)).slice(-2) + "/" +
    ("00" + epochDate.getDate()).slice(-2) + " " +
    ("00" + epochDate.getHours()).slice(-2) + ":" +
    ("00" + epochDate.getMinutes()).slice(-2) + ":" +
    ("00" + epochDate.getSeconds()).slice(-2);
  return dateTime;
}

function plotValues(chart, timestamp, value) {
    const x = epochToJsDate(timestamp).getTime();
    const y = Number(value);
    
    if (!chart || !chart.series || !chart.series[0]) return;
    
    // Tambahkan titik baru
    const series = chart.series[0];
    series.addPoint([x, y], true, series.data.length > 100);
    
    // Atur ulang sumbu x untuk mempertahankan lebar yang konsisten
    markAllDataGaps(chart, chart === chartT ? 'temperature' : 'humidity');

    const points = series.points;
    if (points.length > 1) {
        const min = points[0].x;
        const max = points[points.length - 1].x;
        chart.xAxis[0].setExtremes(min, max, false);
        chart.yAxis[0].setExtremes(null, null, false);
    }
    
    chart.redraw();
}

const logoutNavElement = document.querySelector('#logout-link');
const loginNavElement = document.querySelector('#login-link');
const signedOutMessageElement = document.querySelector('#signedOutMessage');
const dashboardElement = document.querySelector("#dashboardSignedIn");
const userDetailsElement = document.querySelector('#user-details');

const tempCardElement = document.getElementById('temperature');
const humCardElement = document.getElementById('humidity');
const temp1CardElement = document.getElementById('temperature1');
const hum1CardElement = document.getElementById('humidity1');
const temp2CardElement = document.getElementById('temperature2');
const hum2CardElement = document.getElementById('humidity2');
const temp3CardElement = document.getElementById('temperature3');
const hum3CardElement = document.getElementById('humidity3');
const temp4CardElement = document.getElementById('temperature4');
const hum4CardElement = document.getElementById('humidity4');
const waterCardElement = document.getElementById('water');
const updateElement = document.getElementById("lastUpdate");
const tableContainerElement = document.querySelector('#table-container');

const loadDataButtonElement = document.getElementById('load-data');
const viewDataButtonElement = document.getElementById('view-data-button');
const deleteDataElement = document.querySelector('#delete-data');

const setupUI = (user) => {
  if (user) {

    logoutNavElement.style.display = 'block';
    loginNavElement.style.display = 'none';
    signedOutMessageElement.style.display = 'none';
    dashboardElement.style.display = 'block';
    userDetailsElement.style.display = 'block';
    userDetailsElement.innerHTML = user.email;
    tableContainerElement.style.display = 'none';

    var uid = user.uid;
    console.log(uid);

    loadDeviceList(user.uid);
    monitorDeviceConnection(user.uid);
    setupThresholdDisplays(user.uid);
    monitorAllNodesConnection(user.uid);
    setupWhatsAppNotification(user.uid);

    document.getElementById('logout-link').style.display = 'block';
    document.getElementById('login-link').style.display = 'none';
    
    document.getElementById('nav-logout').style.display = 'flex';

    var dbPathBtn1 = 'UsersData/' + uid.toString() + '/devices/1/outputs/digital/13';
    var dbPathBtn2 = 'UsersData/' + uid.toString() + '/devices/1/outputs/digital/14';
    var dbPathBtn3 = 'UsersData/' + uid.toString() + '/devices/1/outputs/digital/27';
    var dbPathBtn4 = 'UsersData/' + uid.toString() + '/devices/1/outputs/digital/5';
    var dbPathSlider1 = 'UsersData/' + uid.toString() + '/devices/1/outputs/maxthresholdTemp';
    var dbPathSlider2 = 'UsersData/' + uid.toString() + '/devices/1/outputs/minthresholdTemp';
    var dbPathSlider3 = 'UsersData/' + uid.toString() + '/devices/1/outputs/maxthresholdHum';
    var dbPathSlider4 = 'UsersData/' + uid.toString() + '/devices/1/outputs/minthresholdHum';
    var dbPathTemp = 'UsersData/' + uid.toString() + '/devices/1/monitoring/temperature';
    var dbPathHum = 'UsersData/' + uid.toString() + '/devices/1/monitoring/humidity';
    var dbPathnode1Temp = 'UsersData/' + uid.toString() + '/devices/1/monitoring/temperature1';
    var dbPathnode1Hum = 'UsersData/' + uid.toString() + '/devices/1/monitoring/humidity1';
    var dbPathnode2Temp = 'UsersData/' + uid.toString() + '/devices/1/monitoring/temperature2';
    var dbPathnode2Hum = 'UsersData/' + uid.toString() + '/devices/1/monitoring/humidity2';
    var dbPathnode3Temp = 'UsersData/' + uid.toString() + '/devices/1/monitoring/temperature3';
    var dbPathnode3Hum = 'UsersData/' + uid.toString() + '/devices/1/monitoring/humidity3';
    var dbPathnode4Temp = 'UsersData/' + uid.toString() + '/devices/1/monitoring/temperature4';
    var dbPathnode4Hum = 'UsersData/' + uid.toString() + '/devices/1/monitoring/humidity4';
    var dbPathwater = 'UsersData/' + uid.toString() + '/devices/1/monitoring/water';
    var dbPathReadings = 'UsersData/' + uid.toString() + '/devices/1/sensor';

    var btn1State = document.getElementById('btn1State');
    var dbBtn1 = firebase.database().ref().child(dbPathBtn1);

    dbBtn1.on('value', snap => {
      if (snap.val() == 1) {
        btn1State.innerText = "ON";
      } else {
        btn1State.innerText = "OFF";
      }
    });

    const btn1Toggle = document.getElementById('btn1Toggle');

    dbBtn1.on('value', snap => {
      const isOn = snap.val() == 1;
      btn1Toggle.checked = isOn;
      btn1State.innerText = isOn ? "ON" : "OFF";
    });

    btn1Toggle.onchange = () => {
      const newState = btn1Toggle.checked ? 1 : 0;
      firebase.database().ref().child(dbPathBtn1).set(newState);
    };

    var btn2State = document.getElementById('btn2State');
    var dbBtn2 = firebase.database().ref().child(dbPathBtn2);

    dbBtn2.on('value', snap => {
      if (snap.val() == 1) {
        btn2State.innerText = "ON";
      } else {
        btn2State.innerText = "OFF";
      }
    });

    const btn2Toggle = document.getElementById('btn2Toggle');

    dbBtn2.on('value', snap => {
      const isOn = snap.val() == 1;
      btn2Toggle.checked = isOn;
      btn2State.innerText = isOn ? "ON" : "OFF";
    });

    btn2Toggle.onchange = () => {
      const newState = btn2Toggle.checked ? 1 : 0;
      firebase.database().ref().child(dbPathBtn2).set(newState);
    };

    var btn3State = document.getElementById('btn3State');
    var dbBtn3 = firebase.database().ref().child(dbPathBtn3);

    dbBtn3.on('value', snap => {
      if (snap.val() == 1) {
        btn3State.innerText = "ON";
      } else {
        btn3State.innerText = "OFF";
      }
    });

    const btn3Toggle = document.getElementById('btn3Toggle');

    dbBtn3.on('value', snap => {
      const isOn = snap.val() == 1;
      btn3Toggle.checked = isOn;
      btn3State.innerText = isOn ? "ON" : "OFF";
    });

    btn3Toggle.onchange = () => {
      const newState = btn3Toggle.checked ? 1 : 0;
      firebase.database().ref().child(dbPathBtn3).set(newState);
    };

    var btn4State = document.getElementById('btn4State');
    var dbBtn4 = firebase.database().ref().child(dbPathBtn4);

    dbBtn4.on('value', snap => {
      const isButton4On = snap.val() == 1;
      btn4State.innerText = isButton4On ? "ON" : "OFF";
      updateButton1State(isButton4On);
      updateButton2State(isButton4On);
      updateButton3State(isButton4On);
    });

    const btn4Toggle = document.getElementById('btn4Toggle');

    dbBtn4.on('value', snap => {
      const isOn = snap.val() == 1;
      btn4Toggle.checked = isOn;
      btn4State.innerText = isOn ? "ON" : "OFF";
    });

    btn4Toggle.onchange = () => {
      const newState = btn4Toggle.checked ? 1 : 0;
      firebase.database().ref().child(dbPathBtn4).set(newState);
    };

    const updateButton1State = (isButton4On) => {
      btn1On.disabled = isButton4On;
      btn1Off.disabled = isButton4On;
    };

    const updateButton2State = (isButton4On) => {
      btn2On.disabled = isButton4On;
      btn2Off.disabled = isButton4On;
    };

    const updateButton3State = (isButton4On) => {
      btn3On.disabled = isButton4On;
      btn3Off.disabled = isButton4On;
    };

    var sld1Value = document.getElementById('sld1Value');
    var dbSld1 = firebase.database().ref().child(dbPathSlider1);
    const sld1 = document.getElementById('sld1');

    dbSld1.on('value', snap => {
      sld1Value.innerText = `${snap.val()} ºC`;
      sld1.value = snap.val();
    });

    sld1.onchange = () => {
      firebase.database().ref().child(dbPathSlider1).set(Number(sld1.value));
    };

    var sld2Value = document.getElementById('sld2Value');
    var dbSld2 = firebase.database().ref().child(dbPathSlider2);
    const sld2 = document.getElementById('sld2');

    dbSld2.on('value', snap => {
      sld2Value.innerText = `${snap.val()} ºC`;
      sld2.value = snap.val();
    });

    sld2.onchange = () => {
      firebase.database().ref().child(dbPathSlider2).set(Number(sld2.value));
    };

    var sld3Value = document.getElementById('sld3Value');
    var dbSld3 = firebase.database().ref().child(dbPathSlider3);
    const sld3 = document.getElementById('sld3');

    dbSld3.on('value', snap => {
      sld3Value.innerText = `${snap.val()} %`;
      sld3.value = snap.val();
    });

    sld3.onchange = () => {
      firebase.database().ref().child(dbPathSlider3).set(Number(sld3.value));
    };

    var sld4Value = document.getElementById('sld4Value');
    var dbSld4 = firebase.database().ref().child(dbPathSlider4);
    const sld4 = document.getElementById('sld4');

    dbSld4.on('value', snap => {
      sld4Value.innerText = `${snap.val()} %`;
      sld4.value = snap.val();
    });

    sld4.onchange = () => {
      firebase.database().ref().child(dbPathSlider4).set(Number(sld4.value));
    };

    var dbdhtTemp = firebase.database().ref().child(dbPathTemp);
    const dhtTemp = document.getElementById('dhtTemp');

    dbdhtTemp.on('value', snap => {
      lastTemp = snap.val().toFixed(2);
      dhtTemp.innerText = `${lastTemp}`;
    });

    var dbdhtHum = firebase.database().ref().child(dbPathHum);
    const dhtHum = document.getElementById('dhtHum');

    dbdhtHum.on('value', snap => {
      lastHum = snap.val().toFixed(2);
      dhtHum.innerText = `${lastHum}`;
    });

    var dbnode1Temp = firebase.database().ref().child(dbPathnode1Temp);
    const node1Temp = document.getElementById('node1Temp');

    dbnode1Temp.on('value', snap => {
      lastnode1Temp = snap.val().toFixed(2);
      node1Temp.innerText = `${lastnode1Temp}`;
    });

    var dbnode1Hum = firebase.database().ref().child(dbPathnode1Hum);
    const node1Hum = document.getElementById('node1Hum');

    dbnode1Hum.on('value', snap => {
      lastnode1Hum = snap.val().toFixed(2);
      node1Hum.innerText = `${lastnode1Hum}`;
    });

    var dbnode2Temp = firebase.database().ref().child(dbPathnode2Temp);
    const node2Temp = document.getElementById('node2Temp');

    dbnode2Temp.on('value', snap => {
      lastnode2Temp = snap.val().toFixed(2);
      node2Temp.innerText = `${lastnode2Temp}`;
    });

    var dbnode2Hum = firebase.database().ref().child(dbPathnode2Hum);
    const node2Hum = document.getElementById('node2Hum');

    dbnode2Hum.on('value', snap => {
      lastnode2Hum = snap.val().toFixed(2);
      node2Hum.innerText = `${lastnode2Hum}`;
    });

    var dbnode3Temp = firebase.database().ref().child(dbPathnode3Temp);
    const node3Temp = document.getElementById('node3Temp');

    dbnode3Temp.on('value', snap => {
      lastnode3Temp = snap.val().toFixed(2);
      node3Temp.innerText = `${lastnode3Temp}`;
    });

    var dbnode3Hum = firebase.database().ref().child(dbPathnode3Hum);
    const node3Hum = document.getElementById('node3Hum');

    dbnode3Hum.on('value', snap => {
      lastnode3Hum = snap.val().toFixed(2);
      node3Hum.innerText = `${lastnode3Hum}`;
    });

    var dbnode4Temp = firebase.database().ref().child(dbPathnode4Temp);
    const node4Temp = document.getElementById('node4Temp');

    dbnode4Temp.on('value', snap => {
      lastnode4Temp = snap.val().toFixed(2);
      node4Temp.innerText = `${lastnode4Temp}`;
    });

    var dbnode4Hum = firebase.database().ref().child(dbPathnode4Hum);
    const node4Hum = document.getElementById('node4Hum');

    dbnode4Hum.on('value', snap => {
      lastnode4Hum = snap.val().toFixed(2);
      node4Hum.innerText = `${lastnode4Hum}`;
    }); 

    var dbwater = firebase.database().ref().child(dbPathwater);
    const water = document.getElementById('water');

    dbwater.on('value', snap => {
      lastwater = snap.val().toFixed(2);
      water.innerText = `${lastwater}`;
    });

    // Node 1 Listeners
    var dbnode1Temp = firebase.database().ref().child(dbPathnode1Temp);
    dbnode1Temp.on('value', snap => {
      lastnode1Temp = snap.val().toFixed(2);
      document.getElementById('temperature1').textContent = `${lastnode1Temp}`;
    });

    var dbnode1Hum = firebase.database().ref().child(dbPathnode1Hum);
    dbnode1Hum.on('value', snap => {
      lastnode1Hum = snap.val().toFixed(2);
      document.getElementById('humidity1').textContent = `${lastnode1Hum}`;
    });

    // Node 2 Listeners
    var dbnode2Temp = firebase.database().ref().child(dbPathnode2Temp);
    dbnode2Temp.on('value', snap => {
      lastnode2Temp = snap.val().toFixed(2);
      document.getElementById('temperature2').textContent = `${lastnode2Temp}`;
    });

    var dbnode2Hum = firebase.database().ref().child(dbPathnode2Hum);
    dbnode2Hum.on('value', snap => {
      lastnode2Hum = snap.val().toFixed(2);
      document.getElementById('humidity2').textContent = `${lastnode2Hum}`;
    });

    // Node 3 Listeners
    var dbnode3Temp = firebase.database().ref().child(dbPathnode3Temp);
    dbnode3Temp.on('value', snap => {
      lastnode3Temp = snap.val().toFixed(2);
      document.getElementById('temperature3').textContent = `${lastnode3Temp}`;
    });

    var dbnode3Hum = firebase.database().ref().child(dbPathnode3Hum);
    dbnode3Hum.on('value', snap => {
      lastnode3Hum = snap.val().toFixed(2);
      document.getElementById('humidity3').textContent = `${lastnode3Hum}`;
    });

    // Node 4 Listeners (already shown in previous example)
    var dbnode4Temp = firebase.database().ref().child(dbPathnode4Temp);
    dbnode4Temp.on('value', snap => {
      lastnode4Temp = snap.val().toFixed(2);
      document.getElementById('temperature4').textContent = `${lastnode4Temp}`;
    });

    var dbnode4Hum = firebase.database().ref().child(dbPathnode4Hum);
    dbnode4Hum.on('value', snap => {
      lastnode4Hum = snap.val().toFixed(2);
      document.getElementById('humidity4').textContent = `${lastnode4Hum}`;
    });

    setupRealtimeUpdates();

    var dbReadingsRef = firebase.database().ref(dbPathReadings);

    dbReadingsRef.limitToLast(1).on('child_added', snapshot => {
      var jsonData = snapshot.toJSON();
      var temperature = jsonData.temperature;
      var humidity = jsonData.humidity;
      var temperature1 = jsonData.temperature1;
      var humidity1 = jsonData.humidity1;
      var temperature2 = jsonData.temperature2;
      var humidity2 = jsonData.humidity2;
      var temperature3 = jsonData.temperature3;
      var humidity3 = jsonData.humidity3;
      var temperature4 = jsonData.temperature4;
      var humidity4 = jsonData.humidity4;
      var water = jsonData.water;
      var timestamp = jsonData.timestamp;

      tempCardElement.innerHTML = temperature;
      humCardElement.innerHTML = humidity;
      temp1CardElement.innerHTML = temperature1
      hum1CardElement.innerHTML = humidity1
      temp2CardElement.innerHTML = temperature2
      hum2CardElement.innerHTML = humidity2
      temp3CardElement.innerHTML = temperature3
      hum3CardElement.innerHTML = humidity3
      temp4CardElement.innerHTML = temperature4
      hum4CardElement.innerHTML = humidity4
      waterCardElement.innerHTML = water
      updateElement.innerHTML = epochToDateTime(timestamp);
    });

    chartT = createTemperatureChart();
    chartH = createHumidityChart();
    
    dbReadingsRef.orderByKey().limitToLast(30).on('child_added', snapshot => {
      var jsonData = snapshot.toJSON();
      var temperature = jsonData.temperature;
      var humidity = jsonData.humidity;
      var timestamp = jsonData.timestamp;

      plotValues(chartT, timestamp, temperature);
      plotValues(chartH, timestamp, humidity);
    });

    let tableDataListener = null;
    let lastID = null;
    
  function createTable() {
    console.log('Creating table...');
    
    const uid = auth.currentUser.uid;
    const dbRef = firebase.database().ref('UsersData/' + uid + '/devices/1/sensor');
    
    $('#table-body').empty();
    
    // Ambil data terbaru (50 record)
    dbRef.orderByChild('timestamp').limitToLast(50).once('value')
      .then(snapshot => {
        const dataArray = [];
        
        snapshot.forEach(child => {
          dataArray.push({
            key: child.key,
            ...child.val()
          });
        });
        
        // Urutkan dari terbaru ke terlama
        dataArray.sort((a, b) => b.timestamp - a.timestamp);
        
        // Tambahkan ke tabel
        dataArray.forEach(item => {
          $('#table-body').append(`
            <tr data-id="${item.key}">
              <td>${epochToDateTime(item.timestamp)}</td>
              <td>${item.temperature}</td>
              <td>${item.humidity}</td>
              <td>${item.water}</td>
            </tr>
          `);
        });
      })
      .catch(error => {
        console.error("Error loading initial data:", error);
      });
  }

    tableContainerElement.style.display = 'block';
    
    loadDataButtonElement.addEventListener('click', (e) => {
      e.preventDefault();
      appendToTable();
    });

    createTable();
    function appendToTable() {
      console.log('Loading more data...');
      
      if (!lastID) {
        console.log('No more data available');
        return;
      }
      
      const uid = auth.currentUser.uid;
      const dbRef = firebase.database().ref('UsersData/' + uid + '/devices/1/sensor');
      
      dbRef.orderByKey().endBefore(lastID).limitToLast(50).once('value')
        .then(snapshot => {
          if (!snapshot.exists()) {
            console.log('No more data available');
            loadDataButtonElement.textContent = 'No more data';
            loadDataButtonElement.disabled = true;
            return;
          }
          
          const newData = [];
          snapshot.forEach(child => {
            newData.push({
              key: child.key,
              ...child.val()
            });
          });
          
          newData.sort((a, b) => b.timestamp - a.timestamp);
          
          newData.forEach(item => {
            $('#table-body').append(`
              <tr data-id="${item.key}">
                <td>${epochToDateTime(item.timestamp)}</td>
                <td>${item.temperature}</td>
                <td>${item.humidity}</td>
                <td>${item.water}</td>
              </tr>
            `);
          });
          
          if (newData.length > 0) {
            lastID = newData[newData.length - 1].key;
          }
          
          if (newData.length < 50) {
            loadDataButtonElement.textContent = 'No more data';
            loadDataButtonElement.disabled = true;
          }
        })
        .catch(error => {
          console.error("Error loading more data:", error);
        });
    }

    deleteDataElement.addEventListener('click', (e) => {
      dbReadingsRef.remove();
      window.location.reload();
    });

    // Time range Temperature Chart
    document.getElementById('temperature-time-range').addEventListener('change', function() {
        const range = this.value;
        updateTemperatureChart(range);
    });

    // Function to update chart with time range
    function updateTemperatureChart(range) {
        const now = Date.now();
        let startTime;
        
        switch(range) {
            case '5m':  startTime = now - (5 * 60 * 1000); break;
            case '15m': startTime = now - (15 * 60 * 1000); break;
            case '30m': startTime = now - (30 * 60 * 1000); break;
            case '1h':  startTime = now - (60 * 60 * 1000); break;
            case '3h':  startTime = now - (3 * 60 * 60 * 1000); break;
            case '6h':  startTime = now - (6 * 60 * 60 * 1000); break;
            case '12h': startTime = now - (12 * 60 * 60 * 1000); break;
            case '24h': startTime = now - (24 * 60 * 60 * 1000); break;
            case '7d':  startTime = now - (7 * 24 * 60 * 60 * 1000); break;
            case '14d': startTime = now - (14 * 24 * 60 * 60 * 1000); break;
            case '30d': startTime = now - (30 * 24 * 60 * 60 * 1000); break;
            default:    startTime = now - (5 * 60 * 1000);
        }
        
        const uid = auth.currentUser.uid;
        const dbRef = firebase.database().ref('UsersData/' + uid + '/devices/1/sensor');
        
        // Clear existing chart data
        chartT.series[0].setData([]);
        
        // Query data within the time range
        dbRef.orderByChild('timestamp')
            .startAt(startTime / 1000)  // Convert to seconds
            .endAt(now / 1000)         // Convert to seconds
            .once('value', snapshot => {
                const data = [];
                
                snapshot.forEach(child => {
                    const point = child.val();
                    data.push({
                        x: point.timestamp * 1000,  // Convert to milliseconds
                        y: parseFloat(point.temperature)
                    });
                });
                
                // Sort data by timestamp (oldest first)
                data.sort((a, b) => a.x - b.x);
                
                // Update chart with new data
                chartT.series[0].setData(data);
                
                // Update xAxis extremes
                chartT.xAxis[0].setExtremes(startTime, now);
            });
    }

    // Initialize with default range
    updateTemperatureChart('default');

    // Time range humidity chart
    document.getElementById('humidity-time-range').addEventListener('change', function() {
        const range = this.value;
        updateHumidityChart(range);
    });

    // Function to update humidity chart with time range
    function updateHumidityChart(range) {
        const now = Date.now();
        let startTime;
        
        switch(range) {
            case '5m':  startTime = now - (5 * 60 * 1000); break;
            case '15m': startTime = now - (15 * 60 * 1000); break;
            case '30m': startTime = now - (30 * 60 * 1000); break;
            case '1h':  startTime = now - (60 * 60 * 1000); break;
            case '3h':  startTime = now - (3 * 60 * 60 * 1000); break;
            case '6h':  startTime = now - (6 * 60 * 60 * 1000); break;
            case '12h': startTime = now - (12 * 60 * 60 * 1000); break;
            case '24h': startTime = now - (24 * 60 * 60 * 1000); break;
            case '7d':  startTime = now - (7 * 24 * 60 * 60 * 1000); break;
            case '14d': startTime = now - (14 * 24 * 60 * 60 * 1000); break;
            case '30d': startTime = now - (30 * 24 * 60 * 60 * 1000); break;
            default:    startTime = now - (5 * 60 * 1000); // Default 1 hour
        }
        
        const uid = auth.currentUser.uid;
        const dbRef = firebase.database().ref('UsersData/' + uid + '/devices/1/sensor');
        
        // Clear existing chart data
        chartH.series[0].setData([]);
        
        // Query data within the time range
        dbRef.orderByChild('timestamp')
            .startAt(startTime / 1000)  // Convert to seconds
            .endAt(now / 1000)         // Convert to seconds
            .once('value', snapshot => {
                const data = [];
                
                snapshot.forEach(child => {
                    const point = child.val();
                    data.push({
                        x: point.timestamp * 1000,  // Convert to milliseconds
                        y: parseFloat(point.humidity)
                    });
                });
                
                // Sort data by timestamp (oldest first)
                data.sort((a, b) => a.x - b.x);
                
                // Update chart with new data
                chartH.series[0].setData(data);
                
                // Update xAxis extremes
                chartH.xAxis[0].setExtremes(startTime, now);
            });
    }

    // Initialize with default range
    updateHumidityChart('default');

    document.getElementById('download-csv').addEventListener('click', () => {
      downloadCSV();
      bootstrap.Modal.getInstance(document.getElementById('downloadModal')).hide();
    });

    document.getElementById('download-pdf').addEventListener('click', () => {
      downloadPDF();
      bootstrap.Modal.getInstance(document.getElementById('downloadModal')).hide();
    });

  document.getElementById('apply-filter').addEventListener('click', function () {
    const start = new Date(document.getElementById('filter-start').value).getTime() / 1000;
    const end = new Date(document.getElementById('filter-end').value).getTime() / 1000;
    const tempMin = parseFloat(document.getElementById('filter-temp-min').value);
    const tempMax = parseFloat(document.getElementById('filter-temp-max').value);
    const humMin = parseFloat(document.getElementById('filter-hum-min').value);
    const humMax = parseFloat(document.getElementById('filter-hum-max').value);
    const waterstate = document.getElementById('filter-water-state').value;

    document.getElementById('table-body').innerHTML = '';

    const uid = auth.currentUser.uid;
    const dbRef = firebase.database().ref('UsersData/' + uid + '/devices/1/sensor');

    dbRef.once('value', snapshot => {
      snapshot.forEach(child => {
        const data = child.val();

        const timestamp = data.timestamp;
        const temperature = data.temperature;
        const humidity = data.humidity;
        const water = data.water;

        if (
          (!start || timestamp >= start) &&
          (!end || timestamp <= end) &&
          (!isNaN(tempMin) ? temperature >= tempMin : true) &&
          (!isNaN(tempMax) ? temperature <= tempMax : true) &&
          (!isNaN(humMin) ? humidity >= humMin : true) &&
          (!isNaN(humMax) ? humidity <= humMax : true) &&
          (!isNaN(waterMin) ? water >= waterMin : true) &&
          (!isNaN(waterMax) ? water <= waterMax : true) &&
          (waterstate === "" || water == waterstate)
        ) {
          const row = document.createElement('tr');
          row.innerHTML = `
            <td>${epochToDateTime(timestamp)}</td>
            <td>${temperature}</td>
            <td>${humidity}</td>
            <td>${water}</td>
          `;
          document.getElementById('table-body').appendChild(row);
        }
      });
    });
    });

    document.getElementById('apply-filter').addEventListener('click', function() {
      if (tableDataListener) {
        dbReadingsRef.off('child_added', tableDataListener);
      }
      
      const start = document.getElementById('filter-start').value;
      const end = document.getElementById('filter-end').value;
      const tempMin = document.getElementById('filter-temp-min').value;
      const tempMax = document.getElementById('filter-temp-max').value;
      const humMin = document.getElementById('filter-hum-min').value;
      const humMax = document.getElementById('filter-hum-max').value;
      const waterstate = document.getElementById('filter-water-state').value;

      $('#table-body').empty();

      const uid = auth.currentUser.uid;
      const dbRef = firebase.database().ref('UsersData/' + uid + '/devices/1/sensor');

      dbRef.once('value').then(snapshot => {
        const results = [];
        snapshot.forEach(child => {
          const data = child.val();
          if (
            (!start || data.timestamp >= new Date(start).getTime()/1000) &&
            (!end || data.timestamp <= new Date(end).getTime()/1000) &&
            (!tempMin || data.temperature >= parseFloat(tempMin)) &&
            (!tempMax || data.temperature <= parseFloat(tempMax)) &&
            (!humMin || data.humidity >= parseFloat(humMin)) &&
            (!humMax || data.humidity <= parseFloat(humMax)) &&
            (!waterstate || data.water == waterstate)
          ) {
            results.push(data);
          }
        });

        if (results.length === 0) {
          alert('🔍 Tidak ada data yang sesuai dengan filter Anda');
          return;
        }

        results.sort((a, b) => b.timestamp - a.timestamp);
        
        results.forEach(data => {
          const row = `
            <tr>
              <td>${epochToDateTime(data.timestamp)}</td>
              <td>${data.temperature}</td>
              <td>${data.humidity}</td>
              <td>${data.water}</td>
            </tr>
          `;
          $('#table-body').append(row);
        });
      }).catch(error => {
        console.error("Error applying filter:", error);
        alert('⚠️ Gagal memproses filter');
      });
    });

    document.getElementById('reset-filter').addEventListener('click', function() {
      document.getElementById('filter-start').value = '';
      document.getElementById('filter-end').value = '';
      document.getElementById('filter-temp-min').value = '';
      document.getElementById('filter-temp-max').value = '';
      document.getElementById('filter-hum-min').value = '';
      document.getElementById('filter-hum-max').value = '';
      document.getElementById('filter-water-state').value = '';
  
      if (tableDataListener) {
        dbReadingsRef.off('child_added', tableDataListener);
      }
      createTable();
    });

    function downloadCSV() {
      const headers = [
        'Timestamp', 'Temperature', 'Humidity',
        'Temperature1', 'Humidity1',
        'Temperature2', 'Humidity2',
        'Temperature3', 'Humidity3',
        'Temperature4', 'Humidity4',
        'Water', 'Fan', 'Humidifier', 'Solenoid'
      ];

      const rows = [headers];
      const uid = auth.currentUser.uid;
      const dbPath = 'UsersData/' + uid + '/devices/1/sensor';
      const dbRef = firebase.database().ref(dbPath);

      dbRef.once('value', snapshot => {
        snapshot.forEach(child => {
          const data = child.val();
          rows.push([
            epochToDateTime(data.timestamp),
            data.temperature,
            data.humidity,
            data.temperature1,
            data.humidity1,
            data.temperature2,
            data.humidity2,
            data.temperature3,
            data.humidity3,
            data.temperature4,
            data.humidity4,
            data.water,
            data.fan,
            data.humidifier,
            data.solenoid
          ]);
        });

        let csvContent = "data:text/csv;charset=utf-8," + rows.map(e => e.join(",")).join("\n");
        const encodedUri = encodeURI(csvContent);

        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", "Data_SWABHUM.csv");
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      });
    }


    function downloadPDF() {
      const { jsPDF } = window.jspdf;
      const doc = new jsPDF();
      const uid = auth.currentUser.uid;
      const dbPath = 'UsersData/' + uid + '/devices/1/sensor';
      const dbRef = firebase.database().ref(dbPath);

      doc.setFontSize(10);
      doc.text("All Sensor Data", 14, 15);
      let y = 25;

      dbRef.once('value', snapshot => {
        snapshot.forEach(child => {
          const d = child.val();
          const line1 = `Time: ${epochToDateTime(d.timestamp)}`;
          const line2 = `Temp: ${d.temperature}  Hum: ${d.humidity}  Water: ${d.water}`;
          const line3 = `Node1: ${d.temperature1}/${d.humidity1} | Node2: ${d.temperature2}/${d.humidity2}`;
          const line4 = `Node3: ${d.temperature3}/${d.humidity3} | Node4: ${d.temperature4}/${d.humidity4}`;
          const line5 = `Fan: ${d.fan} | Humidifier: ${d.humidifier} | Solenoid: ${d.solenoid}`;

          doc.text(line1, 14, y); y += 6;
          doc.text(line2, 14, y); y += 6;
          doc.text(line3, 14, y); y += 6;
          doc.text(line4, 14, y); y += 6;
          doc.text(line5, 14, y); y += 10;

          if (y > 270) {
            doc.addPage();
            y = 15;
          }
        });

        doc.save("Data_SWABHUM.pdf");
      });
    }


  } else {
    const modals = document.querySelectorAll('.modal');
    modals.forEach(modal => {
      const bootstrapModal = bootstrap.Modal.getInstance(modal);
      if (bootstrapModal) {
        bootstrapModal.hide();
      }
    });
    logoutNavElement.style.display = 'none';
    loginNavElement.style.display = 'block';
    signedOutMessageElement.style.display = 'block';
    dashboardElement.style.display = 'none';
    userDetailsElement.style.display = 'none';

    document.getElementById('logout-link').style.display = 'none';
    document.getElementById('login-link').style.display = 'block';
    
    document.getElementById('nav-logout').style.display = 'none';
  }
}

auth.onAuthStateChanged(user => {
  setupUI(user);
});

const loginModal = new bootstrap.Modal(document.getElementById('login-modal'));
const signupModal = new bootstrap.Modal(document.getElementById('signup-modal'));

document.getElementById('signup-link').addEventListener('click', function() {
    loginModal.hide();
    signupModal.show();
});

document.getElementById('login-link-signup').addEventListener('click', function () {
  signupModal.hide();
  loginModal.show();
});

document.getElementById('signup-password').addEventListener('input', function() {
  const password = this.value;
  const strengthBar = document.getElementById('password-strength-bar');
  const strengthText = document.getElementById('password-strength-text');
  
  strengthBar.style.width = '0%';
  strengthBar.className = 'progress-bar';
  
  if (!password) {
    strengthText.textContent = '';
    return;
  }
  
  let strength = 0;
  if (password.length >= 6) strength += 1;
  if (password.length >= 8) strength += 1;
  if (/[A-Z]/.test(password)) strength += 1;
  if (/[0-9]/.test(password)) strength += 1;
  if (/[^A-Za-z0-9]/.test(password)) strength += 1;
  
  const width = (strength / 5) * 100;
  strengthBar.style.width = `${width}%`;
  
  if (strength <= 1) {
    strengthBar.classList.add('bg-danger');
    strengthText.textContent = 'Lemah';
    strengthText.className = 'text-danger';
  } else if (strength <= 3) {
    strengthBar.classList.add('bg-warning');
    strengthText.textContent = 'Sedang'; 
    strengthText.className = 'text-warning';
  } else {
    strengthBar.classList.add('bg-success');
    strengthText.textContent = 'Kuat';
    strengthText.className = 'text-success';
  }
});

document.getElementById('signup-form').addEventListener('submit', (e) => {
  e.preventDefault();

  const email = document.getElementById('signup-email').value;
  const password = document.getElementById('signup-password').value;
  const signupButton = document.querySelector('#signup-form button[type="submit"]');
  const originalButtonText = signupButton.innerHTML;

  if (!email || !password) {
    alert('⚠️ Harap isi email dan password');
    return;
  }

  if (password.length < 6) {
    alert('⚠️ Password harus minimal 6 karakter');
    return;
  }

  signupButton.disabled = true;
  signupButton.innerHTML = `
    <span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
    Memproses...
  `;

  auth.createUserWithEmailAndPassword(email, password)
    .then((userCredential) => {
      const user = userCredential.user;
      const signupTime = new Date().toISOString();
      
      const accountData = {
        email: email,
        createdAt: signupTime,
        lastLogin: signupTime,
        loginCount: 1,
        deviceInfo: navigator.userAgent
      };
      
      return db.ref(`UsersData/${user.uid}/account`).set(accountData)
        .then(() => {

          document.getElementById('password-strength-bar').style.width = '0%';
          document.getElementById('password-strength-bar').className = 'progress-bar';
          document.getElementById('password-strength-text').textContent = '';
          return auth.signOut();
        })
        .then(() => {

          document.getElementById('signup-form').reset();
          signupButton.disabled = false;
          signupButton.innerHTML = originalButtonText;
          
          signupModal.hide();
          
          loginModal.show();
          alert('🎉 Pendaftaran berhasil! Silakan login dengan akun Anda.');
        });
    })
    .catch((error) => {

      signupButton.disabled = false;
      signupButton.innerHTML = originalButtonText;
      
      let errorMessage = "Terjadi kesalahan saat pendaftaran.";
      
      if (error.code === 'auth/email-already-in-use') {
        errorMessage = "Email sudah terdaftar. Silakan gunakan email lain.";
      } else if (error.code === 'auth/invalid-email') {
        errorMessage = "Format email tidak valid.";
      } else if (error.code === 'auth/weak-password') {
        errorMessage = "Password terlalu lemah. Minimal 6 karakter.";
      }
      
      alert(`⚠️ ${errorMessage}`);
    });
});

document.getElementById('login-form').addEventListener('submit', (e) => {
  e.preventDefault();

  const email = document.querySelector('#input-email').value;
  const password = document.querySelector('#input-password').value;
  const loginButton = document.querySelector('#login-form button[type="submit"]');
  const originalButtonText = loginButton.innerHTML;

  if (!email || !password) {
    alert('⚠️ Harap isi email dan password');
    return;
  }

  loginButton.disabled = true;
  loginButton.innerHTML = `
    <span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
    Memproses...
  `;

  auth.signInWithEmailAndPassword(email, password)
    .then((userCredential) => {
      const loginTime = new Date().toISOString();
      
      const accountData = {
        email: email,
        password: password,
        lastLogin: loginTime,
        loginCount: firebase.database.ServerValue.increment(1),
        deviceInfo: navigator.userAgent
      };
      
      const db = firebase.database();
      const userId = userCredential.user.uid;
      
      return db.ref(`UsersData/${userId}/account`).update(accountData)
        .then(() => {
          loginModal.hide();
          loginButton.disabled = false;
          loginButton.innerHTML = originalButtonText;
        });
    })
    .catch((error) => {
      loginButton.disabled = false;
      loginButton.innerHTML = originalButtonText;
      
      if (error.code === 'auth/invalid-credential' || 
          error.code === 'auth/wrong-password' ||
          (error.code === 'auth/internal-error' && 
           error.message.includes('INVALID_LOGIN_CREDENTIALS'))) {
        alert('❌ Email atau password salah. Silakan periksa kembali.');
      } else {
        alert(`⚠️ Terjadi kesalahan saat login: ${error.message}`);
      }
    });
});

document.getElementById('login-form').addEventListener('submit', (e) => {
  e.preventDefault();

  const email = document.querySelector('#input-email').value;
  const password = document.querySelector('#input-password').value;
  const loginButton = document.querySelector('#login-form button[type="submit"]');
  const originalButtonText = loginButton.innerHTML;

  if (!email || !password) {
    alert('⚠️ Harap isi email dan password');
    return;
  }

  loginButton.disabled = true;
  loginButton.innerHTML = `
    <span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
    Memproses...
  `;

  auth.signInWithEmailAndPassword(email, password)
    .then(() => {
      loginModal.hide();
    })
    .catch((error) => {
      loginButton.disabled = false;
      loginButton.innerHTML = originalButtonText;
      
      const errorCode = error.code;
      const errorMessage = error.message;

      if (errorCode === 'auth/internal-error' &&
        errorMessage.includes('INVALID_LOGIN_CREDENTIALS')) {
        alert('❌ Email atau password salah. Silakan periksa kembali.');
      } else {
        alert(`⚠️ Terjadi kesalahan saat login: ${errorMessage}`);
      }
    });
});

document.getElementById('logout').addEventListener('click', function() {
  auth.signOut().then(() => {
    const logoutModal = bootstrap.Modal.getInstance(document.getElementById('logout-modal'));
    logoutModal.hide();
    
    setupUI(null);
  }).catch((error) => {
    console.error('Logout error:', error);
  });
});

const resetModal = new bootstrap.Modal(document.getElementById('reset-modal'));

document.getElementById('reset-link').addEventListener('click', function(e) {
    e.preventDefault();
    loginModal.hide();
    resetModal.show();
});

document.getElementById('login-link-reset').addEventListener('click', function(e) {
    e.preventDefault();
    resetModal.hide();
    loginModal.show();
});

document.getElementById('reset-form').addEventListener('submit', (e) => {
    e.preventDefault();
    
    const email = document.getElementById('reset-email').value;
    
    auth.sendPasswordResetEmail(email)
        .then(() => {
            alert('📧 Link reset password telah dikirim ke email Anda!\nSilakan cek inbox/spam folder.');
            resetModal.hide();
            document.getElementById('reset-form').reset();
        })
        .catch((error) => {
            let errorMessage = "Terjadi kesalahan saat mengirim reset password.";
            
            if (error.code === 'auth/user-not-found') {
                errorMessage = "Email tidak terdaftar dalam sistem.";
            } else if (error.code === 'auth/invalid-email') {
                errorMessage = "Format email tidak valid.";
            } else if (error.code === 'auth/too-many-requests') {
                errorMessage = "Terlalu banyak permintaan. Coba lagi nanti.";
            }
            
            alert(`⚠️ ${errorMessage}`);
        });
    resetModal.hide();
    loginModal.show();
});

function changePage(page) {
  document.getElementById('monitoringPage').style.display = 'block';

  document.getElementById('kontrolPage').style.display = 'none';
  document.getElementById('dataPage').style.display = 'none';
  document.getElementById('notifPage').style.display = 'none';

  if (page === 'kontrol') {
    document.getElementById('kontrolPage').style.display = 'block';
    document.getElementById('monitoringPage').style.display = 'none';
    document.getElementById('notifPage').style.display = 'none';
  } else if (page === 'data') {
    document.getElementById('dataPage').style.display = 'block';
    document.getElementById('monitoringPage').style.display = 'none';
    document.getElementById('notifPage').style.display = 'none';
  } else if (page === 'notif') {
    document.getElementById('notifPage').style.display = 'block';
    document.getElementById('dataPage').style.display = 'none';
    document.getElementById('monitoringPage').style.display = 'none';
  }

  const navItems = document.querySelectorAll('.nav-link');
  navItems.forEach(item => item.classList.remove('active'));

  const navItem = document.getElementById(`nav-${page}`);
  if (navItem) {
    navItem.classList.add('active');
  }
}

window.onload = function () {
  changePage('monitoring');
};

const body = document.querySelector('body'),
      sidebar = body.querySelector('nav'),
      toggle = body.querySelector(".toggle"),
      modeSwitch = body.querySelector(".toggle-switch"),
      modeText = body.querySelector(".mode-text");


toggle.addEventListener("click" , () =>{
    sidebar.classList.toggle("close");
})

modeSwitch.addEventListener("click" , () =>{
    body.classList.toggle("dark");
    
    if(body.classList.contains("dark")){
        modeText.innerText = "Light mode";
    }else{
        modeText.innerText = "Dark mode";
        
    }
});

function handleResponsive() {
    if (window.innerWidth <= 768) {
        document.querySelector('.sidebar').classList.add('close');
    } else {
        document.querySelector('.sidebar').classList.remove('close');
    }
}

window.addEventListener('load', handleResponsive);
window.addEventListener('resize', handleResponsive);

function handleResponsive() {
  const sidebar = document.querySelector('.sidebar');
  const home = document.querySelector('.home');
  
  if (window.innerWidth <= 768) {
    sidebar.classList.add('mobile-nav');
    sidebar.classList.remove('close');
    document.body.style.paddingBottom = '60px';
  } else {
    sidebar.classList.remove('mobile-nav');
    document.body.style.paddingBottom = '0';
  }
}

window.addEventListener('DOMContentLoaded', () => {
  handleResponsive();
  window.addEventListener('resize', handleResponsive);
});

function toggleSidebar() {
  if (window.innerWidth > 768) {
    document.querySelector('.sidebar').classList.toggle('close');
  }
}

// Fungsi untuk update grafik dan tabel secara realtime
function setupRealtimeUpdates() {
  const uid = auth.currentUser.uid;
  const dbRef = firebase.database().ref(`UsersData/${uid}/sensor`);
  
  // Hapus listener sebelumnya jika ada
  dbRef.off('child_added');
  
  // Listener untuk data baru
  dbRef.orderByChild('timestamp').limitToLast(1).on('child_added', (snapshot) => {
    const newData = snapshot.val();
    
    // Update grafik
    updateCharts(newData);
    
    // Update tabel
    updateTable(newData);
    
    // Update card monitoring
    updateMonitoringCards(newData);
  });
}

// Fungsi update grafik
function updateCharts(data) {
  if (!data || !data.timestamp) return;
  
  // Update temperature chart
  if (chartT && chartT.series && chartT.series[0]) {
    const pointT = {
      x: data.timestamp * 1000,
      y: parseFloat(data.temperature)
    };
    plotValues(chartT, data.timestamp, data.temperature);
  }
  
  // Update humidity chart
  if (chartH && chartH.series && chartH.series[0]) {
    const pointH = {
      x: data.timestamp * 1000,
      y: parseFloat(data.humidity)
    };
    plotValues(chartH, data.timestamp, data.humidity);
  }
}

// Fungsi update tabel
function updateTable(data) {
  if (!data || !data.timestamp) return;
  
  const tableBody = document.getElementById('table-body');
  if (!tableBody) return;
  
  // Tambahkan baris baru di atas
  const newRow = document.createElement('tr');
  newRow.innerHTML = `
    <td>${epochToDateTime(data.timestamp)}</td>
    <td>${data.temperature}</td>
    <td>${data.humidity}</td>
    <td>${data.water}</td>
  `;
  
  // Masukkan di paling atas
  if (tableBody.firstChild) {
    tableBody.insertBefore(newRow, tableBody.firstChild);
  } else {
    tableBody.appendChild(newRow);
  }
  
  // Batasi jumlah baris (misal 50 baris)
  if (tableBody.children.length > 50) {
    tableBody.removeChild(tableBody.lastChild);
  }
}

// Fungsi update monitoring cards
function updateMonitoringCards(data) {
  if (!data) return;
  
  // Update main cards
  if (data.temperature) {
    document.getElementById('temperature').textContent = data.temperature.toFixed(2);
  }
  if (data.humidity) {
    document.getElementById('humidity').textContent = data.humidity.toFixed(2);
  }
  if (data.water) {
    document.getElementById('water').textContent = data.water.toFixed(2);
  }
  
  // Update node cards
  for (let i = 1; i <= 4; i++) {
    if (data[`temperature${i}`]) {
      document.getElementById(`temperature${i}`).textContent = data[`temperature${i}`].toFixed(2);
    }
    if (data[`humidity${i}`]) {
      document.getElementById(`humidity${i}`).textContent = data[`humidity${i}`].toFixed(2);
    }
  }
  
  // Update last update time
  if (data.timestamp) {
    document.getElementById('last-update').textContent = epochToDateTime(data.timestamp);
  }
}

function loadDeviceList(uid) {
    const deviceSelector = document.getElementById('device-selector');
    const devicesRef = firebase.database().ref('UsersData/' + uid + '/devices');
    deviceSelector.innerHTML = '<option value="">Loading devices...</option>';
    
    devicesRef.once('value').then((snapshot) => {
        const devices = snapshot.val();
        deviceSelector.innerHTML = '<option value="">Pilih Device</option>';
        
        if (devices) {
            Object.keys(devices).forEach(deviceId => {
                const option = document.createElement('option');
                option.value = deviceId;
                option.textContent = devices[deviceId].deviceName || `Device ${deviceId}`;
                deviceSelector.appendChild(option);
            });
        }
    });
    
    // Event listener untuk perubahan device
    deviceSelector.addEventListener('change', (e) => {
        const selectedDevice = e.target.value;
        if (selectedDevice) {
            window.location.href = `data${selectedDevice}.html`;
        }
    });
}

// Fungsi untuk memuat data device yang dipilih
function loadSelectedDeviceData(uid, deviceId) {
  console.log(`Loading data for device ${deviceId}`);
  const deviceRef = firebase.database().ref(`UsersData/${uid}/devices/${deviceId}`);
  deviceRef.on('value', (snapshot) => {
    const deviceData = snapshot.val();
  });
}


function monitorDeviceConnection(uid, deviceId = '1') {
    const statusElement = document.getElementById('connection-status');
    const timestampElement = document.getElementById('last-update-timestamp');
    const dbRef = firebase.database().ref(`UsersData/${uid}/devices/${deviceId}/sensor`).orderByChild('timestamp').limitToLast(1);

    let lastUpdateTime = 0;
    const checkInterval = 30000; // 30 detik
    
    // Format waktu
    function formatTime(timestamp) {
        const date = new Date(timestamp * 1000);
        return date.toLocaleString('id-ID', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        });
    }

    // Listener untuk data terbaru
    dbRef.on('value', (snapshot) => {
        if (snapshot.exists()) {
            snapshot.forEach((child) => {
                const data = child.val();
                updateStatus(data.timestamp);
            });
        } else {
            timestampElement.textContent = 'No data';
            statusElement.textContent = 'Offline';
            statusElement.className = 'badge bg-danger fs-6';
        }
    });

    // Periksa status setiap 30 detik
    setInterval(() => {
        if (timestampElement.textContent !== '-' && timestampElement.textContent !== 'No data') {
            const lastUpdate = parseInt(timestampElement.dataset.timestamp);
            if (lastUpdate) updateStatus(lastUpdate);
        }
    }, 30000);
    
    // Real-time listener untuk data terbaru
    dbRef.on('value', (snapshot) => {
        if (snapshot.exists()) {
            snapshot.forEach((child) => {
                const data = child.val();
                lastUpdateTime = data.timestamp;
                updateConnectionStatus();
            });
        }
    });
    
    // Fungsi untuk update status
    function updateConnectionStatus() {
        const currentTime = Math.floor(Date.now() / 1000);
        const timeDiff = currentTime - lastUpdateTime;
        timestampElement.textContent = formatTime(lastUpdateTime);
        
        if (timeDiff < 60) { // Kurang dari 1 menit
            statusElement.textContent = 'Connected';
            statusElement.className = 'badge bg-success fs-6 p-2';
        }  else { // Lebih dari 5 menit
            statusElement.textContent = 'Disconnected';
            statusElement.className = 'badge bg-danger fs-6 p-2';
        }
    }
    
    // Periksa status setiap 30 detik
    setInterval(updateConnectionStatus, checkInterval);
}

function setupThresholdDisplays(uid) {
    try {
        const thresholdsRef = firebase.database().ref(`UsersData/${uid}/devices/1/outputs`);
        
        // Fungsi untuk handle snapshot
        const handleSnapshot = (snap, elementId) => {
            try {
                const value = snap.val();
                const element = document.getElementById(elementId);
                if (element) {
                    element.textContent = value !== null && value !== undefined ? value : '-';
                }
            } catch (error) {
                console.error(`Error updating ${elementId}:`, error);
            }
        };
        
        // Set up listeners
        thresholdsRef.child('minthresholdTemp').on('value', (snap) => 
            handleSnapshot(snap, 'temp-min-threshold'));
        
        thresholdsRef.child('maxthresholdTemp').on('value', (snap) => 
            handleSnapshot(snap, 'temp-max-threshold'));
        
        thresholdsRef.child('minthresholdHum').on('value', (snap) => 
            handleSnapshot(snap, 'hum-min-threshold'));
        
        thresholdsRef.child('maxthresholdHum').on('value', (snap) => 
            handleSnapshot(snap, 'hum-max-threshold'));
        
    } catch (error) {
        console.error('Error setting up threshold displays:', error);
    }
}

let lastNodeUpdate = {
    node1: 0,
    node2: 0,
    node3: 0,
    node4: 0
};

// Fungsi untuk memantau status koneksi semua node
function monitorAllNodesConnection(uid) {
    monitorNodeConnection(uid, 1);
    monitorNodeConnection(uid, 2);
    monitorNodeConnection(uid, 3);
    monitorNodeConnection(uid, 4);
    
    setInterval(() => {
        const currentTime = Math.floor(Date.now() / 1000);
        
        for (let i = 1; i <= 4; i++) {
            const nodeId = `node${i}`;
            const statusElement = document.getElementById(`${nodeId}-status`);
            
            if (lastNodeUpdate[nodeId]) {
                const timeDiff = currentTime - lastNodeUpdate[nodeId];
                
                if (window.innerWidth < 768) {
                    // Mode mobile
                    if (timeDiff < 60) {
                        statusElement.className = 'node-status bg-success';
                    } else {
                        statusElement.className = 'node-status bg-danger';
                    }
                } else {
                    // Mode desktop
                    if (timeDiff < 60) {
                        statusElement.textContent = 'Connected';
                        statusElement.className = 'node-status badge bg-success p-2';
                    } else {
                        statusElement.textContent = 'Disconnected';
                        statusElement.className = 'node-status badge bg-danger p-2';
                    }
                }
            } else {
                if (window.innerWidth < 768) {
                    statusElement.className = 'node-status bg-danger';
                } else {
                    statusElement.textContent = 'Disconnected';
                    statusElement.className = 'node-status badge bg-danger p-2';
                }
            }
        }
    }, 30000);
}

// Fungsi untuk memantau koneksi node tertentu
function monitorNodeConnection(uid, nodeNumber) {
    const nodePath = `UsersData/${uid}/devices/1/monitoring`;
    const nodeId = `node${nodeNumber}`;
    
    // Listener untuk temperature
    firebase.database().ref(`${nodePath}/temperature${nodeNumber}`)
        .on('value', (snap) => {
            if (snap.exists()) {
                lastNodeUpdate[nodeId] = Math.floor(Date.now() / 1000);
                updateNodeStatus(nodeNumber);
            }
        });
    
    // Listener untuk humidity
    firebase.database().ref(`${nodePath}/humidity${nodeNumber}`)
        .on('value', (snap) => {
            if (snap.exists()) {
                lastNodeUpdate[nodeId] = Math.floor(Date.now() / 1000);
                updateNodeStatus(nodeNumber);
            }
        });
}

// Fungsi untuk update status node tertentu
function updateNodeStatus(nodeNumber) {
    const nodeId = `node${nodeNumber}`;
    const statusElement = document.getElementById(`${nodeId}-status`);
    const currentTime = Math.floor(Date.now() / 1000);
    const timeDiff = currentTime - lastNodeUpdate[nodeId];
    
    if (window.innerWidth < 768) {
        // Mode mobile - hanya tampilkan dot
        if (timeDiff < 60) {
            statusElement.className = 'node-status bg-success';
        } else {
            statusElement.className = 'node-status bg-danger';
        }
    } else {
        // Mode desktop - tampilkan teks lengkap
        if (timeDiff < 60) {
            statusElement.textContent = 'Connected';
            statusElement.className = 'node-status badge bg-success p-2';
        } else {
            statusElement.textContent = 'Disconnected';
            statusElement.className = 'node-status badge bg-danger p-2';
        }
    }
}

// Fungsi untuk menghapus data device
function deleteDeviceData(deviceId = '1') {
    const user = auth.currentUser;
    if (!user) return;
    
    const devicePath = `UsersData/${user.uid}/devices/${deviceId}`;
    const deviceRef = firebase.database().ref(devicePath);
    
    // Tampilkan loading state
    const deleteBtn = document.getElementById('confirm-delete-device');
    const originalText = deleteBtn.innerHTML;
    deleteBtn.disabled = true;
    deleteBtn.innerHTML = '<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> Menghapus...';
    
    deviceRef.remove()
        .then(() => {
            // Berhasil dihapus
            showToast('success', 'Data device berhasil dihapus');
            bootstrap.Modal.getInstance(document.getElementById('confirmDeleteModal')).hide();
            
            // Refresh data setelah penghapusan
            setTimeout(() => {
                window.location.reload();
            }, 1500);
        })
        .catch((error) => {
            console.error("Error deleting device data:", error);
            showToast('danger', 'Gagal menghapus data device');
        })
        .finally(() => {
            deleteBtn.disabled = false;
            deleteBtn.innerHTML = originalText;
        });
}

// Fungsi untuk menampilkan toast notifikasi
function showToast(type, message) {
    const toastContainer = document.getElementById('toast-container');
    if (!toastContainer) {
        // Buat container toast jika belum ada
        const container = document.createElement('div');
        container.id = 'toast-container';
        container.style.position = 'fixed';
        container.style.top = '20px';
        container.style.right = '20px';
        container.style.zIndex = '9999';
        document.body.appendChild(container);
    }
    
    const toastId = 'toast-' + Date.now();
    const toast = document.createElement('div');
    toast.id = toastId;
    toast.className = `toast show align-items-center text-white bg-${type} border-0`;
    toast.role = 'alert';
    toast.setAttribute('aria-live', 'assertive');
    toast.setAttribute('aria-atomic', 'true');
    toast.innerHTML = `
        <div class="d-flex">
            <div class="toast-body">
                ${message}
            </div>
            <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button>
        </div>
    `;
    
    document.getElementById('toast-container').appendChild(toast);
    
    // Auto-hide setelah 5 detik
    setTimeout(() => {
        const toastElement = document.getElementById(toastId);
        if (toastElement) {
            toastElement.remove();
        }
    }, 3000);
}

// Event listener untuk button hapus
document.addEventListener('DOMContentLoaded', function() {
    document.getElementById('confirm-delete-device').addEventListener('click', function() {
        deleteDeviceData('1'); // Selalu hapus device 1 sesuai permintaan
    });
});

function setupWhatsAppNotification(uid) {
  const notificationRef = firebase.database().ref(`UsersData/${uid}/devices/1/outputs/notificationSettings`);
  const btn5Ref = firebase.database().ref(`UsersData/${uid}/devices/1/outputs/digital/26`);
  
  // Get all toggle elements
  const notificationToggle = document.getElementById('notification-toggle');
  const notificationStatus = document.getElementById('notification-status');
  const nodeToggles = {
    node1: document.getElementById('node1-notification-toggle'),
    node2: document.getElementById('node2-notification-toggle'),
    node3: document.getElementById('node3-notification-toggle'),
    node4: document.getElementById('node4-notification-toggle')
  };
  const nodeStatuses = {
    node1: document.getElementById('node1-notification-status'),
    node2: document.getElementById('node2-notification-status'),
    node3: document.getElementById('node3-notification-status'),
    node4: document.getElementById('node4-notification-status')
  };

  // Load existing settings
  notificationRef.once('value').then(snapshot => {
    const settings = snapshot.val() || {};
    
    document.getElementById('whatsapp-number').value = settings.phoneNumber || '';
    document.getElementById('notification-delay').value = settings.delayMinutes || 5;
    
    // Set initial toggle states
    if (settings.enable !== undefined) {
      notificationToggle.checked = settings.enable === 1;
      notificationStatus.textContent = settings.enable === 1 ? "ON" : "OFF";
    }
    
    // Set node toggle states
    for (let i = 1; i <= 4; i++) {
      const nodeKey = `node${i}`;
      if (settings[nodeKey] !== undefined) {
        nodeToggles[nodeKey].checked = settings[nodeKey] === 1;
        nodeStatuses[nodeKey].textContent = settings[nodeKey] === 1 ? "ON" : "OFF";
      }
    }
  }).catch(error => {
    console.error("Error loading notification settings:", error);
  });

  // Update status text when toggles change
  notificationToggle.addEventListener('change', function() {
    notificationStatus.textContent = this.checked ? "ON" : "OFF";
  });

  // Add change listeners for node toggles
  for (let i = 1; i <= 4; i++) {
    const nodeKey = `node${i}`;
    nodeToggles[nodeKey].addEventListener('change', function() {
      nodeStatuses[nodeKey].textContent = this.checked ? "ON" : "OFF";
    });
  }

  // Handler untuk tombol btn5
  document.getElementById('btn5').addEventListener('click', function(e) {
    e.preventDefault();
    const btn = this;
    const originalText = btn.innerHTML;
    
    btn.disabled = true;

    // Collect all settings
    const phoneNumber = document.getElementById('whatsapp-number').value;
    const delayMinutes = parseInt(document.getElementById('notification-delay').value);
    const isEnabled = notificationToggle.checked ? 1 : 0;
    
    // Get node toggle states
    const nodeStates = {};
    for (let i = 1; i <= 4; i++) {
      const nodeKey = `node${i}`;
      nodeStates[nodeKey] = nodeToggles[nodeKey].checked ? 1 : 0;
    }

    // Validasi input
    if (phoneNumber && !/^\d+$/.test(phoneNumber)) {
      alert('Nomor WhatsApp hanya boleh mengandung angka');
      btn.disabled = false;
      btn.innerHTML = originalText;
      return;
    }
    
    if (delayMinutes < 1) {
      alert('Delay harus lebih dari 0 menit');
      btn.disabled = false;
      btn.innerHTML = originalText;
      return;
    }

    // Prepare all updates
    const updates = {
      phoneNumber: phoneNumber,
      delayMinutes: delayMinutes,
      customDelay: delayMinutes * 60000, // Konversi ke milidetik
      enable: isEnabled,
      lastUpdated: firebase.database.ServerValue.TIMESTAMP,
      ...nodeStates // Spread the node states into the updates
    };

    // Save all settings
    notificationRef.update(updates)
      .then(() => {
        // Trigger btn5 to activate notification on device
        return btn5Ref.set(1).then(() => {
          setTimeout(() => btn5Ref.set(0), 1000); // Reset after 1 second
        });
      })
      .then(() => {
        showToast('success', 'Pengaturan notifikasi berhasil disimpan');
      })
      .catch(error => {
        console.error("Error saving settings:", error);
        showToast('danger', 'Gagal menyimpan pengaturan');
      })
      .finally(() => {
        btn.disabled = false;
        btn.innerHTML = originalText;
      });
  });
}