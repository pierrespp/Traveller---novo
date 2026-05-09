const fs = require('fs');
const path = require('path');

const baseStr = fs.readFileSync(path.join(__dirname, 'ruleset-base.json'), 'utf8');
const base = JSON.parse(baseStr);

const c1 = JSON.parse(fs.readFileSync(path.join(__dirname, 'ruleset-careers-1.json'), 'utf8'));
const c2 = JSON.parse(fs.readFileSync(path.join(__dirname, 'ruleset-careers-2.json'), 'utf8'));
const c3 = JSON.parse(fs.readFileSync(path.join(__dirname, 'ruleset-careers-3.json'), 'utf8'));

base.careers = [...c1, ...c2, ...c3];

fs.writeFileSync(path.join(__dirname, 'ruleset.json'), JSON.stringify(base, null, 2));

console.log('ruleset.json generated successfully!');
