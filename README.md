# The Aastha Times

A React and Vite front page served with its Express news API.

## Run locally

```sh
npm install
npm start
```

Open [http://127.0.0.1:5173](http://127.0.0.1:5173). The API runs on port 3000.

## Deploy to Render

The `render.yaml` Blueprint builds the Vite app and runs the Express server as a
production web service. Push this project to a GitHub repository, then in Render
choose **New + → Blueprint** and connect that repository. Render will read
`render.yaml` and create the `aastha-times` service.

The service serves the built homepage and `/api` endpoints from the same
origin. No frontend API URL or secret environment variables are required.
