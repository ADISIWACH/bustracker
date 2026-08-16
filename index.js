if (window.SSTAuth && SSTAuth.isLoggedIn()) {
  const trackerLink = document.querySelector('.home-card.student-card');
  if (trackerLink) {
    trackerLink.href = "./mainpage.html";
    trackerLink.querySelector("h2").textContent = "Open tracker";
    trackerLink.querySelector("p").textContent =
      "You are signed in. Go to your live bus map and trip details.";
    trackerLink.querySelector(".card-cta").textContent = "Open tracker →";
  }
}
