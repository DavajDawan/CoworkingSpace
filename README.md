# Room Booking API

Ett REST API för rumsbokning med realtidsnotifieringar, JWT-autentisering och rollbaserad åtkomstkontroll (RBAC).

---

## Tekniker

- **Node.js** + **Express.js**
- **MongoDB** + **Mongoose**
- **JWT** + **bcrypt** (autentisering)
- **Socket.io** (realtidsnotifieringar)
- **Redis** (caching)
- **Morgan** (loggning)

---

## Kom igång lokalt

### 1. Klona projektet och installera beroenden

```bash
npm install
```

### 2. Skapa en `.env`-fil i rooten med följande variabler

```env
MONGODB_URI=mongodb://localhost:27017/room-booking
JWT_SECRET=din-hemliga-nyckel
PORT=8000
REDIS_URL=redis://localhost:6379
```

### 3. Starta servern

```bash
npm run dev
```

Servern körs på `http://localhost:8000`

---

## API-dokumentation

### Autentisering

| Metod | Route | Beskrivning | Auth |
|-------|-------|-------------|------|
| POST | `/register` | Registrera ny användare | Nej |
| POST | `/login` | Logga in, få JWT-token | Nej |

**POST /register** – Request body:
```json
{
  "username": "johndoe",
  "password": "password123"
}
```

**POST /login** – Response:
```json
{
  "token": "eyJhbGci..."
}
```

---

### Rumshantering (Endast Admin)

Skicka token i header: `Authorization: Bearer <token>`

| Metod | Route | Beskrivning |
|-------|-------|-------------|
| GET | `/rooms` | Hämta alla rum |
| POST | `/rooms` | Skapa nytt rum |
| PUT | `/rooms/:id` | Uppdatera rum |
| DELETE | `/rooms/:id` | Ta bort rum |

**POST /rooms** – Request body:
```json
{
  "name": "Konferensrum 1",
  "capacity": 10,
  "type": "conference"
}
```

---

### Bokningar

| Metod | Route | Beskrivning | Vem |
|-------|-------|-------------|-----|
| POST | `/bookings` | Skapa bokning | User/Admin |
| GET | `/bookings` | Hämta bokningar | User (egna) / Admin (alla) |
| PUT | `/bookings/:id` | Uppdatera bokning | Skapare/Admin |
| DELETE | `/bookings/:id` | Ta bort bokning | Skapare/Admin |

**POST /bookings** – Request body:
```json
{
  "roomId": "60d5ec49f1b2c8a1b8e4e1a1",
  "startTime": "2026-04-10T09:00:00.000Z",
  "endTime": "2026-04-10T11:00:00.000Z"
}
```

---

### Användarhantering (Endast Admin)

| Metod | Route | Beskrivning |
|-------|-------|-------------|
| GET | `/users` | Hämta alla användare och deras bokningar |
| PUT | `/users/:id` | Uppdatera användare (username/role) |
| DELETE | `/users/:id` | Ta bort användare och deras bokningar |

---

## Realtidsnotifieringar (Socket.io)

Anslut till servern via Socket.io och lyssna på följande events:

| Event | När |
|-------|-----|
| `bookingCreated` | En bokning skapas |
| `bookingUpdated` | En bokning ändras |
| `bookingDeleted` | En bokning tas bort |

---

## Felhantering

| Statuskod | Betydelse |
|-----------|-----------|
| 400 | Felaktig förfrågan (t.ex. ogiltiga datum) |
| 401 | Saknar eller ogiltig token |
| 403 | Inte behörig (t.ex. icke-admin försöker hantera rum) |
| 404 | Resursen hittades inte |
| 409 | Rummet är redan bokat för angiven tid |
| 500 | Serverfel |
