import { get, run, now } from './db.js';

const articles = [
  ['Laptop will not turn on', '1. Connect the charger and wait 10 minutes.\n2. Remove all USB devices.\n3. Hold the power button for 15 seconds, then try again.\n4. Still dead? Raise a Hardware ticket with High priority.'],
  ['Fix a flickering monitor', '1. Reseat both ends of the display cable.\n2. Try another cable or port.\n3. Check the refresh rate in display settings.\n4. Update the graphics driver.'],
  ['Printer is not printing', '1. Check power, paper and ink.\n2. Clear the print queue.\n3. Restart the printer and your computer.'],
  ['Email not syncing on your phone', '1. Check your internet connection.\n2. Confirm sync is turned on for the account.\n3. Remove the account and add it again.'],
  ['Slow internet or high ping', '1. Restart the router.\n2. Use a wired connection if possible.\n3. Close downloads and video streams.\n4. Raise a ticket with a speed test screenshot.'],
  ['Request access to a new tool', 'Raise a Software ticket with the tool name, why you need it and your manager\'s name.'],
  ['Charged twice for a subscription', '1. Check whether one charge is only pending.\n2. If both are completed, raise a Payments ticket with the dates and amounts.\nNever share your full card number.'],
  ['How to write a good ticket', 'Say what happened, when it started, what you already tried and attach a screenshot.'],
];

for (const [title, body] of articles) {
  if (await get('SELECT 1 FROM articles WHERE title=?', title)) continue;
  await run('INSERT INTO articles(title,body,created_at) VALUES (?,?,?)', title, body, now());
}
console.log('Articles added');
process.exit();
