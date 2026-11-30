'use strict';

document.getElementById('bandwidthForm').addEventListener('submit', function (event) {
  event.preventDefault();
  const calls = document.getElementById('calls');
  if (!calls.reportValidity()) return;
  const count = Number(calls.value);
  const fullHD = document.getElementById('quality').value === 'fullhd';
  const download = count * (fullHD ? 3 : 1.2) * 1.25;
  const upload = count * (fullHD ? 2.5 : 1.2) * 1.25;
  document.getElementById('estimate').textContent =
    `At least ${download.toFixed(1)} Mbps download and ${upload.toFixed(1)} Mbps upload, including 25% headroom.`;
  document.getElementById('result').hidden = false;
});
