const swaggerDocument = {
  "openapi": "3.0.0",
  "info": {
    "title": "KIMS Parent Mobile API",
    "version": "1.0.0",
    "description": "Mock API for KIMS Parent Mobile Application"
  },
  "servers": [
    {
      "url": "http://localhost:3000/v1",
      "description": "Local server"
    }
  ],
  "components": {
    "securitySchemes": {
      "bearerAuth": {
        "type": "http",
        "scheme": "bearer",
        "bearerFormat": "JWT"
      }
    },
    "schemas": {
      "Error": {
        "type": "object",
        "properties": {
          "error": {
            "type": "object",
            "properties": {
              "code": { "type": "string" },
              "message": { "type": "string" }
            }
          },
          "meta": {
            "type": "object",
            "properties": {
              "requestId": { "type": "string" }
            }
          }
        }
      }
    }
  },
  "security": [
    {
      "bearerAuth": []
    }
  ],
  "paths": {
    "/auth/login": {
      "post": {
        "summary": "Login user",
        "security": [],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "properties": {
                  "email": { "type": "string", "example": "parent@kims.com" },
                  "password": { "type": "string", "example": "password" },
                  "deviceId": { "type": "string", "example": "ios-xxxxx" }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Successful login",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "data": {
                      "type": "object",
                      "properties": {
                        "user": {
                          "type": "object",
                          "properties": {
                            "id": { "type": "string" },
                            "username": { "type": "string" },
                            "displayName": { "type": "string" }
                          }
                        },
                        "accessToken": { "type": "string" },
                        "refreshToken": { "type": "string" },
                        "expiresIn": { "type": "integer" }
                      }
                    }
                  }
                }
              }
            }
          },
          "401": {
            "description": "Invalid credentials"
          }
        }
      }
    },
    "/auth/refresh": {
      "post": {
        "summary": "Refresh access token",
        "security": [],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "properties": {
                  "refreshToken": { "type": "string" }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Token refreshed",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "data": {
                      "type": "object",
                      "properties": {
                        "accessToken": { "type": "string" },
                        "expiresIn": { "type": "integer" }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    },
    "/auth/logout": {
      "post": {
        "summary": "Logout user",
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "properties": {
                  "deviceId": { "type": "string" }
                }
              }
            }
          }
        },
        "responses": {
          "204": {
            "description": "Logged out successfully"
          }
        }
      }
    },
    "/profile": {
      "get": {
        "summary": "Get user profile",
        "responses": {
          "200": {
            "description": "User profile",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "data": {
                      "type": "object",
                      "properties": {
                        "name": { "type": "string" },
                        "email": { "type": "string" },
                        "phone": { "type": "string" },
                        "avatarUrl": { "type": "string" },
                        "students": {
                          "type": "array",
                          "items": {
                            "type": "object",
                            "properties": {
                              "id": { "type": "string" },
                              "name": { "type": "string" },
                              "grade": { "type": "string" },
                              "avatarUrl": { "type": "string" },
                              "nis": { "type": "string" },
                              "waliKelas": { "type": "string" }
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      },
      "put": {
        "summary": "Update user profile",
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "properties": {
                  "name": { "type": "string" },
                  "phone": { "type": "string" },
                  "avatarUrl": { "type": "string" }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Profile updated"
          }
        }
      }
    },
    "/students/{studentId}/achievements": {
      "get": {
        "summary": "Get student achievements",
        "parameters": [
          {
            "name": "studentId",
            "in": "path",
            "required": true,
            "schema": { "type": "string" }
          }
        ],
        "responses": {
          "200": {
            "description": "List of achievements"
          }
        }
      }
    },
    "/students/{studentId}/activities": {
      "get": {
        "summary": "Get student activities",
        "parameters": [
          {
            "name": "studentId",
            "in": "path",
            "required": true,
            "schema": { "type": "string" }
          }
        ],
        "responses": {
          "200": {
            "description": "List of activities"
          }
        }
      }
    },
    "/infos": {
      "get": {
        "summary": "Get information list",
        "parameters": [
          { "name": "category", "in": "query", "schema": { "type": "string", "enum": ["all", "important", "confirmed"] } },
          { "name": "page", "in": "query", "schema": { "type": "integer", "default": 1 } },
          { "name": "limit", "in": "query", "schema": { "type": "integer", "default": 20 } }
        ],
        "responses": {
          "200": {
            "description": "List of infos"
          }
        }
      }
    },
    "/infos/{infoId}": {
      "get": {
        "summary": "Get info detail",
        "parameters": [
          { "name": "infoId", "in": "path", "required": true, "schema": { "type": "string" } }
        ],
        "responses": {
          "200": { "description": "Info detail" }
        }
      }
    },
    "/infos/{infoId}/confirm": {
      "post": {
        "summary": "Confirm reading info",
        "parameters": [
          { "name": "infoId", "in": "path", "required": true, "schema": { "type": "string" } }
        ],
        "responses": {
          "204": { "description": "Confirmed" }
        }
      }
    },
    "/bills": {
      "get": {
        "summary": "Get bills",
        "parameters": [
          { "name": "studentId", "in": "query", "schema": { "type": "string" } }
        ],
        "responses": {
          "200": { "description": "List of bills" }
        }
      }
    },
    "/bills/{billId}": {
      "get": {
        "summary": "Get bill detail",
        "parameters": [
          { "name": "billId", "in": "path", "required": true, "schema": { "type": "string" } }
        ],
        "responses": {
          "200": { "description": "Bill detail" }
        }
      }
    },
    "/payment-methods": {
      "get": {
        "summary": "Get payment methods",
        "responses": {
          "200": { "description": "List of payment methods" }
        }
      }
    },
    "/payments/checkout": {
      "post": {
        "summary": "Create payment session",
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "properties": {
                  "billIds": { "type": "array", "items": { "type": "string" } },
                  "method": { "type": "string" },
                  "callbackUrl": { "type": "string" }
                }
              }
            }
          }
        },
        "responses": {
          "201": { "description": "Payment created" }
        }
      }
    },
    "/payments/{paymentId}": {
      "get": {
        "summary": "Get payment status",
        "parameters": [
          { "name": "paymentId", "in": "path", "required": true, "schema": { "type": "string" } }
        ],
        "responses": {
          "200": { "description": "Payment status" }
        }
      }
    },
    "/payments/{paymentId}/cancel": {
      "post": {
        "summary": "Cancel payment",
        "parameters": [
          { "name": "paymentId", "in": "path", "required": true, "schema": { "type": "string" } }
        ],
        "responses": {
          "204": { "description": "Cancelled" }
        }
      }
    },
    "/schedule": {
      "get": {
        "summary": "Get schedule",
        "parameters": [
          { "name": "studentId", "in": "query", "required": true, "schema": { "type": "string" } },
          { "name": "date", "in": "query", "schema": { "type": "string", "format": "date" } },
          { "name": "weekday", "in": "query", "schema": { "type": "string" } }
        ],
        "responses": {
          "200": { "description": "Schedule list" }
        }
      }
    },
    "/permissions": {
      "get": {
        "summary": "Get permissions history",
        "parameters": [
          { "name": "studentId", "in": "query", "schema": { "type": "string" } },
          { "name": "page", "in": "query", "schema": { "type": "integer", "default": 1 } },
          { "name": "limit", "in": "query", "schema": { "type": "integer", "default": 20 } }
        ],
        "responses": {
          "200": { "description": "Permissions list" }
        }
      },
      "post": {
        "summary": "Request permission",
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "properties": {
                  "studentId": { "type": "string" },
                  "date": { "type": "string", "format": "date" },
                  "reason": { "type": "string" }
                }
              }
            }
          }
        },
        "responses": {
          "201": { "description": "Created" }
        }
      }
    },
    "/permissions/{permissionId}": {
      "get": {
        "summary": "Get permission detail",
        "parameters": [
          { "name": "permissionId", "in": "path", "required": true, "schema": { "type": "string" } }
        ],
        "responses": {
          "200": { "description": "Permission detail" }
        }
      },
      "delete": {
        "summary": "Cancel permission request",
        "parameters": [
          { "name": "permissionId", "in": "path", "required": true, "schema": { "type": "string" } }
        ],
        "responses": {
          "204": { "description": "Deleted" }
        }
      }
    },
    "/btq/summary": {
      "get": {
        "summary": "Get BTQ summary",
        "parameters": [
          { "name": "studentId", "in": "query", "required": true, "schema": { "type": "string" } }
        ],
        "responses": {
          "200": { "description": "BTQ summary" }
        }
      }
    },
    "/btq/sessions": {
      "get": {
        "summary": "Get BTQ sessions",
        "parameters": [
          { "name": "studentId", "in": "query", "required": true, "schema": { "type": "string" } }
        ],
        "responses": {
          "200": { "description": "BTQ sessions" }
        }
      }
    },
    "/prayer/summary": {
      "get": {
        "summary": "Get prayer summary",
        "parameters": [
          { "name": "studentId", "in": "query", "required": true, "schema": { "type": "string" } }
        ],
        "responses": {
          "200": { "description": "Prayer summary" }
        }
      }
    },
    "/behavior/notes": {
      "get": {
        "summary": "Get behavior notes",
        "parameters": [
          { "name": "studentId", "in": "query", "required": true, "schema": { "type": "string" } }
        ],
        "responses": {
          "200": { "description": "Behavior notes" }
        }
      }
    },
    "/communities": {
      "get": {
        "summary": "Get communities",
        "parameters": [
          { "name": "studentId", "in": "query", "required": true, "schema": { "type": "string" } }
        ],
        "responses": {
          "200": { "description": "Communities list" }
        }
      }
    },
    "/reports": {
      "get": {
        "summary": "Get reports list",
        "parameters": [
          { "name": "studentId", "in": "query", "required": true, "schema": { "type": "string" } }
        ],
        "responses": {
          "200": { "description": "Reports list" }
        }
      }
    },
    "/reports/{reportId}": {
      "get": {
        "summary": "Get report detail",
        "parameters": [
          { "name": "reportId", "in": "path", "required": true, "schema": { "type": "string" } }
        ],
        "responses": {
          "200": { "description": "Report detail" }
        }
      }
    },
    "/calendar/events": {
      "get": {
        "summary": "Get calendar events",
        "parameters": [
          { "name": "month", "in": "query", "schema": { "type": "string", "example": "2026-02" } },
          { "name": "start", "in": "query", "schema": { "type": "string", "format": "date" } },
          { "name": "end", "in": "query", "schema": { "type": "string", "format": "date" } }
        ],
        "responses": {
          "200": { "description": "Events list" }
        }
      }
    },
    "/health": {
      "get": {
        "summary": "Health check",
        "responses": {
          "200": { "description": "OK" }
        }
      }
    }
  }
};

module.exports = swaggerDocument;
