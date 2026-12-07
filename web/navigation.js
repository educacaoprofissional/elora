// Restore the independent laboratory page, including legacy bookmarks.
(()=>{function route(){if(location.hash==='#laboratorio')location.replace(new URL('./laboratorio/',location.href).href)}window.addEventListener('hashchange',route);route()})();
