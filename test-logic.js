const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');

const source = fs.readFileSync(path.join(__dirname, 'app.js'), 'utf8');
const elements = {};
// The site's content reaches app.js as #site-data in index.html (written by tools/build.js).
const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
elements['site-data'] = {textContent: html.match(/<script type="application\/json" id="site-data">([\s\S]*?)<\/script>/)[1]};
const context = vm.createContext({
  document: {
    getElementById(id) { return elements[id] ??= { innerHTML: '' }; },
  },
  localStorage: { getItem() {}, setItem() {} },
  Date
});
vm.runInContext(source.slice(0, source.indexOf('let photoSet')), context);
const results = vm.runInContext('results', context);

function test(name, tool, values, expected) {
  results(tool, values);
  for (const value of expected) assert.ok(elements.result.innerHTML.includes(value), name + ' missing ' + value);
  console.log('PASS ' + name);
}
const amounts = {country:'au',tuition:20000,scholarship:2000,paid:5000,living:10000,upfront:2000,fx:200};
test('Budget costs, LKR, and chart', 'budget', amounts, [
  'AUD 30,000 / LKR 6,000,000', 'AUD 25,000 / LKR 5,000,000', 'Net tuition 60%'
]);
test('Excess scholarship', 'budget', {...amounts,scholarship:20001}, ['Check amounts']);
test('Excess deposit', 'budget', {...amounts,paid:18001}, ['Check amounts']);
test('Invalid exchange rate', 'budget', {...amounts,fx:0}, ['Check amounts']);
test('Overflow rejected', 'budget', {...amounts,fx:1e308}, ['Check amounts']);
test('Decimal deposit', 'budget', {country:'ca',tuition:0.3,scholarship:0.1,paid:0.2,living:0,upfront:0,fx:100}, ['CAD 0 / LKR 0']);
test('Study path', 'path', {country:'uk',qual:'O/L or equivalent',level:'Master’s degree',subject:'Engineering',english:'Test completed'}, ['foundation','postgraduate level','scores are accepted']);
test('Intake month offsets', 'timeline', {country:'ca',month:'2027-09'}, ['September 2026','September 2027']);
test('Invalid intake', 'timeline', {country:'ca',month:'2027-13'}, ['Enter a valid start month']);
test('Readiness', 'readiness', {r0:'Prepared',r1:'Not started',r2:'Prepared',r3:'In progress',r4:'Prepared'}, ['3 of 5','value="3"','Prioritize']);
test('Consultation output escaping', 'consult', {country:'nz',level:'Bachelor’s degree',subject:'Engineering',intake:'Within 6 months',questions:'<script>'}, ['&lt;script&gt;','No appointment has been booked']);
assert.ok(!elements.result.innerHTML.includes('<script>'), 'Consultation result escaped markup');
