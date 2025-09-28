// Create Temperature Chart
function createTemperatureChart() {
  var chart = new Highcharts.Chart({
    time:{
      useUTC: false
    },
    chart:{ 
      renderTo:'chart-temperature',
      type: 'spline', 
      zoomType: 'x',
      events: {
        load: function() {
          // Panggil fungsi untuk menandai semua gap data saat chart pertama kali dimuat
          markAllDataGaps(this, 'temperature');
        },
        redraw: function() {
          // Update gap markers setiap kali chart di-redraw (saat zoom/pan)
          markAllDataGaps(this, 'temperature');
        }
      }
    },
    series: [
      {
        name: 'Temperature',
        color: "#004455",
        events: {
        // Update gap markers setiap kali ada data baru ditambahkan
        afterAnimate: function() {
          markAllDataGaps(this.chart, 'temperature');
        }
      }
    }],
    title: { 
      text: undefined
    },
    plotOptions: {
      line: { 
        animation: false,
        dataLabels: { 
          enabled: true 
        }
      }
    },
    xAxis: {
      type: 'datetime',
      dateTimeLabelFormats: { second: '%H:%M:%S' },
      gridLineWidth: 1,
      crosshair: true
    },
    yAxis: {
      title: { 
        text: 'Temperature (ºC)' 
      },
      crosshair: true,
      plotBands: [{
        from: -40,
        to: 0,
        color: 'rgba(68, 170, 213, 0.1)', // semi-transparent blue
        label: {
          text: 'Temperature Threshold',
          style: {
            color: '#606060'
          }
        }
      }]
    },
    credits: { 
      enabled: false 
    }
  });
  return chart;
}

// Create Humidity Chart
function createHumidityChart(){
  var chart = new Highcharts.Chart({
    time:{
      useUTC: false
    },
    chart:{ 
      renderTo:'chart-humidity',
      type: 'spline',
      zoomType: 'x',
      events: {
        load: function() {
          // Panggil fungsi untuk menandai semua gap data saat chart pertama kali dimuat
          markAllDataGaps(this, 'humidity');
        },
        redraw: function() {
          // Update gap markers setiap kali chart di-redraw (saat zoom/pan)
          markAllDataGaps(this, 'humidity');
        },
        selection: function (event) {
          if (event.xAxis) {
            const min = event.xAxis[0].min;
            const max = event.xAxis[0].max;
            updateTimeRangeSelected(max - min);
          }
        }
      }
    },
    series: [{
      events: {
        afterAnimate: function() {
          markAllDataGaps(this.chart, 'humidity');
        }
      },
      name: 'Humidity',
        color: "#004455"
    }],
    title: { 
      text: undefined
    },    
    plotOptions: {
      line: { 
        animation: false,
        dataLabels: { 
          enabled: true 
        }
      },
      series: { 
        color: '#50b8b4' 
      }
    },
    xAxis: {
      type: 'datetime',
      dateTimeLabelFormats: { second: '%H:%M:%S' },
      gridLineWidth: 1,
      crosshair: true
    },
    yAxis: {
      title: { 
        text: 'Humidity (%)' 
      },
      crosshair: true,
      plotBands: [{
        from: -40,
        to: 0,
        color: 'rgba(68, 170, 213, 0.1)', // semi-transparent blue
        label: {
          text: 'Zona Nyaman',
          style: {
            color: '#606060'
          }
        }
      }]
    },
    credits: { 
      enabled: false 
    }
  });
  return chart;
}

// Fungsi untuk update dropdown berdasarkan zoom
function updateTimeRangeSelected(rangeMs) {
  const hours = rangeMs / (60 * 60 * 1000);
  const days = rangeMs / (24 * 60 * 60 * 1000);
  
  let selectedRange = '1h';
  
  if (days >= 15) selectedRange = '30d';
  else if (days >= 7) selectedRange = '15d';
  else if (days >= 5) selectedRange = '7d';
  else if (days >= 3) selectedRange = '5d';
  else if (days >= 1) selectedRange = '3d';
  else if (hours >= 10) selectedRange = '1d';
  else if (hours >= 5) selectedRange = '10h';
  else if (hours >= 2) selectedRange = '5h';
  else if (hours >= 1) selectedRange = '2h';
  
  document.getElementById('temperature-time-range').value = selectedRange;
}

// Fungsi untuk menandai semua gap data termasuk yang lama
function markAllDataGaps(chart, dataType) {
  const series = chart.series[0];
  const points = series.points;
  const gapThreshold = 120 * 1000; // 1 menit dalam milidetik
  
  // Hapus semua plotBand gap yang ada sebelumnya
  chart.xAxis[0].removePlotBand(/^gap-band-/);
  
  if (!points || points.length < 2) return;
  
  // Cari semua gap antara titik data
  for (let i = 1; i < points.length; i++) {
    const prevTime = points[i-1].x;
    const currTime = points[i].x;
    const timeDiff = currTime - prevTime;
    
    if (timeDiff > gapThreshold) {
      // Tambahkan plotBand untuk gap data
      chart.xAxis[0].addPlotBand({
        from: prevTime,
        to: currTime,
        color: 'rgba(150, 150, 150, 0.2)', // Warna abu-abu transparan
        id: 'gap-band-' + dataType + '-' + i + '-' + Date.now(),
        label: {
          text: 'No Data',
          style: {
            color: '#606060',
            fontSize: '10px'
          },
          align: 'center',
          rotation: 90,
          y: 10 // Posisi label lebih ke bawah
        },
        zIndex: 1 // Pastikan di belakang garis chart
      });
    }
  }
  
  // Tambahkan juga pengecekan gap sebelum titik pertama dan setelah titik terakhir
  const firstPoint = points[0];
  const lastPoint = points[points.length - 1];
  const axisExtremes = chart.xAxis[0].getExtremes();
  
  // Gap sebelum titik pertama
  if (firstPoint.x - axisExtremes.min > gapThreshold) {
    chart.xAxis[0].addPlotBand({
      from: axisExtremes.min,
      to: firstPoint.x,
      color: 'rgba(150, 150, 150, 0.2)',
      id: 'gap-band-' + dataType + '-start-' + Date.now(),
      zIndex: 1
    });
  }
  
  // Gap setelah titik terakhir
  if (axisExtremes.max - lastPoint.x > gapThreshold) {
    chart.xAxis[0].addPlotBand({
      from: lastPoint.x,
      to: axisExtremes.max,
      color: 'rgba(150, 150, 150, 0.2)',
      id: 'gap-band-' + dataType + '-end-' + Date.now(),
      label: {
        text: 'No Recent Data',
        style: {
          color: '#606060',
          fontSize: '10px'
        },
        align: 'center',
        rotation: 90,
        y: 10
      },
      zIndex: 1
    });
  }
}
