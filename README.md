# Digital Notes

A full-stack notes application with an Angular client and a TypeScript API.

## Project folders

- notes-ui/ — Angular web application
- notes-api/ — Express API with MongoDB

Install dependencies and follow the README in each folder to run that part of the application.

## Roles and admin setup

New accounts receive the `user` role automatically. Admin accounts can list users, change their roles, view all notes, edit notes, and transfer notes to another user from **Manage users** in the profile menu. Regular users remain limited to their own notes and profiles.

To grant the first admin, update that account directly in MongoDB (replace the email):

```javascript
db.users.updateOne({ email: "admin@example.com" }, { $set: { role: "admin" } })
```

The user should refresh the app after promotion so the UI displays the new role. The API checks the current database role on every protected request, so changing a role takes effect immediately for server authorization.
