fetch('/api/auth/session', { credentials: 'same-origin', cache: 'no-store' })
  .then((response) => {
    if (!response.ok) {
      window.location.replace('/shared/login/');
      return null;
    }
    return response.json();
  })
  .then((result) => {
    if (result?.user) document.documentElement.dataset.account = result.user.email;
  })
  .catch(() => window.location.replace('/shared/login/'));
