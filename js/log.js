function login() {
    let email = document.getElementById("email").value;
    let password = document.getElementById("password").value;


    firebase.auth().signInWithEmailAndPassword(email, password)
        .then((userCredential) => {

           window.open("main.html", "_self");
        })
        .catch((error) => {
          alert("Error al iniciar sesión: " + error.message);
        });

}

function logout() {

    firebase.auth().signOut().then(() => {
  window.open("index.html", "_self");
}).catch((error) => {
    alert("Error al cerrar sesión: " + error.message);
});
}