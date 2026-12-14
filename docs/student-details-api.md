# Student details lookup API

`POST /api/public/student-details` retrieves a student record using the university roll number, mobile number, and date of birth. The route is public and does not require a session or API key. Send requests over HTTPS. The response has `Cache-Control: no-store`.

## Request

Send JSON with all three fields as strings:

```json
{
  "universityRollNo": "123456",
  "mobileNo": "9876543210",
  "dateOfBirth": "2002-01-15"
}
```

`dateOfBirth` accepts `YYYY-MM-DD`, `YYYY/MM/DD`, `YYYY.MM.DD`, `DD-MM-YYYY`, `DD/MM/YYYY`, or `DD.MM.YYYY`. One or two digits are accepted for the month and day. The roll number is matched without case sensitivity. The mobile number must match the stored number exactly, except for surrounding whitespace. All three values must match the same record.

```bash
curl -X POST 'https://YOUR_DOMAIN/api/public/student-details' \
  -H 'Content-Type: application/json' \
  -d '{"universityRollNo":"123456","mobileNo":"9876543210","dateOfBirth":"2002-01-15"}'
```

## Successful response

Current candidates return `source: "candidate"`. `education` contains every education record linked to the verified candidate, including course, domain or main subject, college, university, and session. `certifications` and `payments` contain linked certificate details and payment amounts/statuses. Nullable fields may be `null`.

```json
{
  "success": true,
  "data": {
    "source": "candidate",
    "personal": {
      "name": "STUDENT NAME",
      "email": "student@example.com",
      "mobileNo": "9876543210",
      "fatherName": "PARENT NAME",
      "gender": "MALE",
      "dateOfBirth": "2002-01-15",
      "profilePhoto": "https://example.com/photo.jpg"
    },
    "education": [
      {
        "universityRollNo": "123456",
        "collegeRollNo": "C-123",
        "course": "B.Sc",
        "domainOrMainSubject": "COMPUTER SCIENCE",
        "mjcSubject": "MATHEMATICS",
        "grade": null,
        "marks": null,
        "duration": "6 months",
        "collegeFee": "500",
        "college": { "name": "Example College", "code": "EX" },
        "university": "PATNA UNIVERSITY",
        "session": "2026"
      }
    ],
    "certifications": [],
    "payments": [
      { "amount": 50000, "currency": "INR", "status": "VERIFIED", "verifiedAt": "2026-01-01T00:00:00.000Z" }
    ]
  }
}
```

Payment amounts use the database's integer amount unit (Razorpay minor units, paise for INR).

Older imported students return `source: "legacy"` with the same top-level sections. Their `education` row has `registrationNo`, `course`, `domainOrMainSubject` (the stored honours subject), `honoursSubject`, `topic`, `marks`, `grade`, `semester`, `programHrs`, and `college.name`. Their `certifications` array has `certificateNumber` and `issuedAt`; `payments` is empty. Fields not present in legacy records are omitted.

The API deliberately omits Aadhaar numbers and images, internal database IDs, payment provider IDs and signatures, payment payloads, and verification secrets.

## Errors

| HTTP status | Response message | Meaning |
| --- | --- | --- |
| 400 | `Invalid JSON body` | Body could not be parsed as JSON. |
| 400 | `universityRollNo, mobileNo, and a valid dateOfBirth are required` | A field is missing or the date is invalid. |
| 404 | `No matching student found` | No record matches all three values. |
| 409 | `Multiple student records match these details` | More than one current candidate matches; contact an administrator. |
| 500 | `Unable to retrieve student details` | Server or database failure. |

Error bodies have `{ "success": false, "message": "..." }`. A failed match does not disclose which credential was wrong.

Because this public route returns personal information, add rate limiting at the deployment edge before exposing it to untrusted clients. Do not log request bodies or share the three lookup values in public links.
