const express = require('express');
const jwt = require('jsonwebtoken');
let books = require("./booksdb.js");
const regd_users = express.Router();

let users = [
  {
    "username": "user_225@gmail.com",
    "password": "12345"
  }
];

const isValid = (username) => { //returns boolean
//write code to check if the username is valid
  if (!username) {
    return false;
  }
  let userswithsamename = users.filter((user) => {
    return user.username === username;
  });
  return userswithsamename.length === 0;
}

const authenticatedUser = (username, password) => {
  let validusers = users.filter((user) => {
    return user.username === username && user.password === password;
  });
  return validusers.length > 0;
};

//only registered users can login
regd_users.post("/login", (req, res) => {
  const username = req.body.username;
  const password = req.body.password;

  if (!username || !password) {
    return res.status(404).json({message: "Error logging in"});
  }

  if (authenticatedUser(username, password)) {
    let accessToken = jwt.sign({
      data: password
    }, 'fingerprint_customer', {expiresIn: 60 * 60});

    // this will assign the access token to the session needed for authentication i.e. it will be used in the auth middleware in index.js to verify if the user is logged in or not. the storage will look like this: req.session.authorization = { access } where access is the token
    req.session.authorization = {
      accessToken, username
    };

    return res.status(200).json({message: "User successfully logged in", accessToken: accessToken});
  } else {
    return res.status(208).json({message: "Invalid Login. Check username and password"});
  }
});


// Add a book review. The whole url will look like this: localhost:5000/customer/auth/review/12345?review=This+is+a+great+book
regd_users.put("/auth/review/:isbn", (req, res) => {
  const isbn = req.params.isbn;
  const review = req.query.review;
  const username = req.session.authorization?.username;

  if (!isbn || !review || !username) {
    return res.status(400).json({message: "Missing ISBN, review, or user not authenticated"});
  }

  if (!books[isbn]) {
    return res.status(404).json({message: "Book not found"});
  }

  if (!books[isbn].reviews) {
    books[isbn].reviews = {};
  }

  books[isbn].reviews[username] = review;

  return res.status(200).json({message: "Review successfully posted/updated", reviews: books[isbn].reviews});
});

regd_users.delete('/auth/review/:isbn', function (req, res) {
  const isbn = req.params.isbn;
  const username = req.session.authorization?.username;

  if (!isbn || !username) {
    return res.status(400).json({message: "Missing ISBN or user not authenticated"});
  }

  if (!books[isbn]) {
    return res.status(404).json({message: "Book not found"});
  }

  if (books[isbn].reviews && books[isbn].reviews[username]) {
    delete books[isbn].reviews[username];
    return res.status(200).json({message: "Review deleted successfully"});
  } else {
    return res.status(404).json({message: "Review by this user not found"});
  }
});

module.exports.authenticated = regd_users;
module.exports.isValid = isValid;
module.exports.users = users;
