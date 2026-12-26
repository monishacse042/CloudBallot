import os
from flask import Flask
from flask_cors import CORS
from postgrest.exceptions import APIError
from werkzeug.exceptions import HTTPException
from routes import auth_routes, crud_routes
from utils.responses import fail

import logging
logging.basicConfig(level=logging.INFO)

app = Flask(__name__)
CORS(app, origins=os.getenv("CORS_ORIGINS", "http://localhost:5500,http://127.0.0.1:5500").split(","))
app.register_blueprint(auth_routes.bp)
app.register_blueprint(crud_routes.bp)

@app.errorhandler(Exception)
def handle(error):
    if isinstance(error, HTTPException):
        return fail(error.description, error.code)
    if isinstance(error, APIError):
        return fail("The database rejected the request. Check the values entered.")
    app.logger.exception(error)
    return fail("Server error.", 500)

if __name__ == "__main__":
    app.run(port=5000)
