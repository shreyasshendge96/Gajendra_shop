var deferredPrompt;
var installPWA = document.getElementById("install-pwa");
if (installPWA) installPWA.style.display = 'none';
window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    installPWA.style.display = 'block';
    installPWA.addEventListener('click', (e) => {
        installPWA.style.display = 'none';
        deferredPrompt.prompt();
        deferredPrompt.userChoice.then((choiceResult) => {
            if (typeof gtag === 'function') gtag('event', 'app_requested', {
                'result': choiceResult.outcome
            });
            deferredPrompt = null;
        });
    });
});

var webShare = document.getElementById("web-share");
if (webShare && navigator.share) {
    webShare.style.display = 'block';
    if (webShareData) webShare.addEventListener('click', async () => {
        try {
            await navigator.share(webShareData)
                .catch(err => {});
        } catch (err) {
            webShare.style.display = 'none';
        }
    });
} else if (webShare) {
    webShare.style.display = 'none';
}

var nfcShare = document.getElementById("nfc-share");
if (nfcShare && 'NDEFReader' in window) {
    nfcShare.style.display = 'block';
    if (nfcShareData) nfcShare.addEventListener("click", async () => {
        try {
            const ndef = new NDEFReader();
            const nfcPermissionStatus = await navigator.permissions.query({
                name: "nfc"
            });
            if (nfcPermissionStatus.state === "granted") {
                alert('NFC shared activated');
                await ndef.write(nfcShareData)
                    .catch(err => {
                        alert('NFC share failed');
                    });
            } else {
                nfcShare.style.display = 'none';
            }
        } catch (err) {
            nfcShare.style.display = 'none';
        }
    });
} else if (nfcShare) {
    nfcShare.style.display = 'none';
}

window.addEventListener('appinstalled', (e) => {
    if (typeof gtag === 'function') gtag('event', 'app_installed');
});

(function($) {
    "use strict";

    $("#whatsapp-share").on('click', function() {
        var wanum = new RegExp("^([1-9]{1}[0-9]{3,11})$");
        if (wanum.test($("#whatsapp-share-number").val())) window.location.href = "https://wa.me/" + $("#whatsapp-share-number").attr('data-code') + $("#whatsapp-share-number").val() + "?text=" + document.URL;
        else return false;
    });

    $(".menu-toggle").click(function(e) {
        e.preventDefault();
        $("#sidebar-wrapper").toggleClass("active");
        $(".menu-toggle > .fa-bars, .menu-toggle > .fa-times").toggleClass("fa-bars fa-times");
        $(this).toggleClass("active");
    });

    // Closes responsive menu when a scroll trigger link is clicked
    $('#sidebar-wrapper .scroll').click(function() {
        $("#sidebar-wrapper").removeClass("active");
        $(".menu-toggle").removeClass("active");
        $(".menu-toggle > .fa-bars, .menu-toggle > .fa-times").toggleClass("fa-bars fa-times");
    });

    $(window).on('scroll', function() {
        var scrollPercent = ($(window).scrollTop() + $(window).height()) / $(document).height() * 100;
        if (scrollPercent >= 70) {
            $('#popupModal').modal('show');
            $(window).off('scroll');
        }
    });

    $(function() {
        $('marquee').mouseover(function() {
            $(this).attr('scrollamount', 0);
        }).mouseout(function() {
            $(this).attr('scrollamount', 5);
        });
    });

    $(document).ready(function() {
        if (typeof $.fn.youtube_background !== 'undefined') $('[data-youtube]').youtube_background();
    });
})(jQuery);