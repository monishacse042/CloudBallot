from flask import jsonify

def ok(data=None, status=200, **extra):
    return jsonify(success=True, data=data, **extra), status

def fail(message, status=400):
    return jsonify(success=False, error=message), status
