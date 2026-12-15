document.addEventListener('DOMContentLoaded', () => {
  const screenCards = document.querySelectorAll('.screen-card');

  screenCards.forEach(card => {
    card.addEventListener('click', () => {
      const screenId = card.getAttribute('data-screen-id');
      const screenName = card.getAttribute('data-screen-name');

      localStorage.setItem('selectedScreenId', screenId);
      localStorage.setItem('selectedScreenName', screenName);

      window.location.href = `template-select.html?screen=${screenId}`;
    });
  });
});
