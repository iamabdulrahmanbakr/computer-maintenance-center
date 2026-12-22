# Computer Maintenance Center

A simple website for a computer repair shop, built as a **Network Programming** course project with plain HTML, CSS and JavaScript. No frameworks, no build step, no dependencies.

## What it has

- **Common computer problems** - six cards (slow PC, will not start, overheating, viruses, no internet, lost files)
- **Repair services** - six services, from diagnosis to network setup
- **Service prices** - a table with the time and price for each service
- **Maintenance request form** - name, email, phone, device, problem type and description, validated in JavaScript; saved requests are listed below the form

## Run it

Open `index.html` in any browser. No server needed.

There is no server and the form is a demo for the course: each request is saved
in the browser's `localStorage` only and is not sent to anyone.

## Files

| File | What it does |
| --- | --- |
| `index.html` | Page structure and content |
| `style.css` | All the styling, responsive at 900px and 600px |
| `script.js` | Form validation and saved requests (localStorage) |
