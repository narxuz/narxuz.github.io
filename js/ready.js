/* The last script: the page stands, the opening screen may open the door. */
(function () { document.documentElement.classList.add('ready'); const N = window.NARX, O = window.NARX_OPEN; if (O) { if (O.active && N && N.settled) N.settled(() => O.ready()); else O.ready(); } })();
