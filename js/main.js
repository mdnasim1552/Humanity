/* =========================================================
   Humanity - Template JavaScript (jQuery)
   ========================================================= */
(function ($) {
    'use strict';

    /* ---------- Preloader ---------- */
    $(window).on('load', function () { $('#preloader').fadeOut(500); });
    setTimeout(function () { $('#preloader').fadeOut(500); }, 4000);

    $(function () {

        /* ---------- Background images from data-bg ---------- */
        $('[data-bg]').each(function () {
            $(this).css('background-image', 'url(' + $(this).data('bg') + ')');
        });

        /* ---------- Sticky header ---------- */
        var $nav = $('#mainNav');
        /* Stick as soon as the white top bar has scrolled away, so the menu is never half visible */
        function stickPoint() { return $('.top-bar:visible').outerHeight() || 1; }
        var stickAt = stickPoint();

        function onScroll() {
            var st = $(window).scrollTop();
            $nav.toggleClass('sticky', st > stickAt);
            $('#backToTop').toggleClass('show', st > 500);
            revealOnScroll();
        }
        $(window).on('scroll', onScroll);
        $(window).on('resize', function () { stickAt = stickPoint(); });

        /* ---------- Close mobile menu after choosing a link ---------- */
        $('#navMenu').on('click', 'a[href]:not([data-bs-toggle]):not([href="#"])', function () {
            var menu = document.getElementById('navMenu');
            if ($(menu).hasClass('show')) { bootstrap.Collapse.getOrCreateInstance(menu).hide(); }
        });

        /* ---------- Desktop: parent menu links stay clickable ---------- */
        $('.main-nav .dropdown > .nav-link[href$=".html"]').on('click', function (e) {
            if ($(window).width() >= 992) { e.stopPropagation(); window.location = $(this).attr('href'); }
        });

        /* ---------- Search box under the magnifier ---------- */
        $('.search-open').on('click', function (e) {
            e.preventDefault();
            var $w = $(this).closest('.search-wrap').toggleClass('open');
            $(this).attr('aria-expanded', $w.hasClass('open'));
            if ($w.hasClass('open')) { setTimeout(function () { $w.find('input').trigger('focus'); }, 50); }
        });
        $(document).on('click', function (e) {
            if (!$(e.target).closest('.search-wrap').length) { $('.search-wrap').removeClass('open'); }
        });
        $(document).on('keydown', function (e) { if (e.key === 'Escape') { $('.search-wrap').removeClass('open'); } });

        /* Blog page: show posts matching ?search=... */
        var q = new URLSearchParams(window.location.search).get('search');
        if (q && $('#blog').length) {
            var term = q.toLowerCase(), hits = 0;
            $('#blog .news-card, #blog .blog-list-item').each(function () {
                var ok = $(this).text().toLowerCase().indexOf(term) > -1;
                $(this).closest('[class*="col-"]').addBack().first().toggle(ok);
                if (ok) { hits++; $(this).addClass('visible'); }
            });
            $('#blog .container').first().prepend($('<p class="search-result">').text(hits + ' result(s) for "' + q + '". ').append('<a href="blog.html">Show all posts</a>'));
        }

        /* ---------- Reveal, progress bars, counters ---------- */
        var countersDone = false;

        function inView($el, offset) {
            var wt = $(window).scrollTop(), wb = wt + $(window).height();
            var et = $el.offset().top;
            return et < wb - (offset || 60) && et + $el.outerHeight() > wt;
        }

        function revealOnScroll() {
            $('.reveal:not(.visible)').each(function () {
                if (inView($(this))) { $(this).addClass('visible'); }
            });

            $('.cause-progress:not(.done)').each(function () {
                var $p = $(this);
                if (inView($p, 20)) {
                    var pct = $p.data('percent');
                    $p.addClass('done');
                    $p.find('.fill').css('width', pct + '%');
                    $p.find('.pct-badge').css('left', pct + '%');
                }
            });

            if (!countersDone && $('.counters').length && inView($('.counters'), 80)) {
                countersDone = true;
                $('.counter').each(function () {
                    var $c = $(this);
                    $({ n: 0 }).animate({ n: $c.data('count') }, {
                        duration: 2200,
                        step: function (now) { $c.text(Math.ceil(now).toLocaleString()); },
                        complete: function () { $c.text(Number($c.data('count')).toLocaleString()); }
                    });
                });
            }
        }

        /* ---------- Testimonial slider ---------- */
        $('.t-slider').each(function () {
            var $s = $(this), $slides = $s.find('.t-slide'), $thumbs = $s.find('.t-thumb'), i = 0, timer;
            function go(n) {
                i = (n + $slides.length) % $slides.length;
                $slides.removeClass('active').eq(i).addClass('active');
                $thumbs.removeClass('active').eq(i).addClass('active');
            }
            function auto() { clearInterval(timer); timer = setInterval(function () { go(i + 1); }, 6000); }
            $s.find('.t-next').on('click', function () { go(i + 1); auto(); });
            $s.find('.t-prev').on('click', function () { go(i - 1); auto(); });
            $thumbs.on('click', function () { go($(this).data('index')); auto(); });
            auto();
        });

        /* ---------- Sidebar: upcoming events slider ---------- */
        $('.cs-widget').each(function () {
            var $w = $(this), $slides = $w.find('.ev-slide'), i = 0;
            if (!$slides.length) return;
            function go(n) { i = (n + $slides.length) % $slides.length; $slides.removeClass('active').eq(i).addClass('active'); }
            $w.find('.ev-next').on('click', function () { go(i + 1); });
            $w.find('.ev-prev').on('click', function () { go(i - 1); });
        });

        /* ---------- Event filter (events page) ---------- */
        var $ef = $('#eventFilter');
        if ($ef.length && $('#eventGrid').length) {
            var applyFilter = function () {
                var when = $ef.find('input[name="when"]:checked').val();
                var venue = $ef.find('[name="venue"]').val();
                var from = $ef.find('[name="date"]').val();
                var q = $.trim($ef.find('[name="q"]').val()).toLowerCase();
                var today = new Date().toISOString().slice(0, 10);
                var shown = 0;
                $('#eventGrid .ev-item').each(function () {
                    var $e = $(this), d = $e.data('date');
                    var ok = (when !== 'upcoming' || d >= today) && (!venue || $e.data('venue') === venue) &&
                             (!from || d >= from) && (!q || String($e.data('title')).indexOf(q) > -1);
                    $e.toggleClass('hidden', !ok);
                    if (ok) { shown++; $e.find('.reveal').addClass('visible'); }
                });
                $('.ef-empty').toggleClass('show', shown === 0);
            };
            $ef.on('submit', applyFilter);
            $ef.find('input[type="radio"], select, input[type="date"]').on('change', applyFilter);
            $ef.find('input[type="search"]').on('input', applyFilter);
            $ef.find('.ef-reset').on('click', function () { $ef[0].reset(); applyFilter(); });
        } else if ($ef.length) {
            /* On other pages the filter box takes you to the events page */
            $ef.on('submit', function () { window.location = 'events.html'; });
        }

        /* ---------- Countdown (event single) ---------- */
        $('[data-countdown]').each(function () {
            var $c = $(this), target = new Date($c.data('countdown')).getTime();
            function pad(n) { return (n < 10 ? '0' : '') + n; }
            function tick() {
                var diff = Math.max(0, target - Date.now());
                var s = Math.floor(diff / 1000);
                $c.find('[data-unit="days"]').text(pad(Math.floor(s / 86400)));
                $c.find('[data-unit="hours"]').text(pad(Math.floor(s % 86400 / 3600)));
                $c.find('[data-unit="minutes"]').text(pad(Math.floor(s % 3600 / 60)));
                $c.find('[data-unit="seconds"]').text(pad(s % 60));
            }
            tick(); setInterval(tick, 1000);
        });

        /* ---------- Single gallery: thumbnails follow the carousel ---------- */
        $('#projectCarousel').on('slid.bs.carousel', function (e) {
            $('.project-thumbs button').removeClass('active').eq(e.to).addClass('active');
        });

        /* ---------- Fullwidth gallery: Load More ---------- */
        $('.load-more').on('click', function () {
            var $hidden = $('.more-item:not(.shown)');
            $hidden.slice(0, 5).addClass('shown').hide().fadeIn(500);
            if ($hidden.length <= 5) { $(this).hide(); $('.load-done').fadeIn(300); }
        });

        /* ---------- Gallery filter ---------- */
        $('.gallery-filter li').on('click', function () {
            var filter = $(this).data('filter');
            $(this).addClass('active').siblings().removeClass('active');
            $('.gallery-item').each(function () {
                var $item = $(this);
                if ($item.hasClass('more-item') && !$item.hasClass('shown')) { return; }
                if (filter === 'all' || $item.data('cat') === filter) { $item.stop(true, true).fadeIn(400); }
                else { $item.stop(true, true).fadeOut(300); }
            });
        });

        /* ---------- Lightbox (with next / previous) & video ---------- */
        var mediaEl = document.getElementById('mediaModal');
        var mediaModal = bootstrap.Modal.getOrCreateInstance(mediaEl);
        var $holder = $('#mediaModal .media-holder'), $cap = $('#mediaModal .lb-caption');
        var lbItems = [], lbIndex = 0;

        function showImage(n) {
            lbIndex = (n + lbItems.length) % lbItems.length;
            var $a = $(lbItems[lbIndex]);
            $holder.html($('<img>', { src: $a.attr('href'), alt: $a.data('title') || '' }));
            $cap.html('<span></span><span>' + (lbIndex + 1) + ' of ' + lbItems.length + '</span>');
            $cap.find('span:first').text($a.data('title') || '');
        }

        $('.gallery-link').on('click', function (e) {
            e.preventDefault();
            lbItems = $('.gallery-item:visible .gallery-link').toArray();
            showImage(lbItems.indexOf(this));
            $(mediaEl).addClass('is-gallery');
            mediaModal.show();
        });
        $('.lb-next').on('click', function () { showImage(lbIndex + 1); });
        $('.lb-prev').on('click', function () { showImage(lbIndex - 1); });
        $(document).on('keydown', function (e) {
            if (!$(mediaEl).hasClass('show') || !$(mediaEl).hasClass('is-gallery')) return;
            if (e.key === 'ArrowRight') showImage(lbIndex + 1);
            if (e.key === 'ArrowLeft') showImage(lbIndex - 1);
        });

        $('.play-btn').on('click', function (e) {
            e.preventDefault();
            $(mediaEl).removeClass('is-gallery');
            $cap.empty();
            $holder.html('<div class="ratio ratio-16x9"><iframe src="' + $(this).data('video') + '?autoplay=1" title="Video" allow="autoplay; encrypted-media" allowfullscreen></iframe></div>');
            mediaModal.show();
        });
        $(mediaEl).on('hidden.bs.modal', function () { $holder.empty(); $cap.empty(); });

        /* ---------- Donate modal ---------- */
        var donateModal = bootstrap.Modal.getOrCreateInstance(document.getElementById('donateModal'));

        $(document).on('click', '.btn-donate-open', function (e) {
            e.preventDefault();
            var cause = $(this).data('cause');
            if (cause) { $('#donateCause').val(cause); } else { $('#donateCause').prop('selectedIndex', 0); }
            $('.donate-msg').empty();
            donateModal.show();
        });

        function updateTotal() {
            var v = parseFloat($('#donateAmount').val()) || 0;
            $('#donateTotal').text('$' + v.toLocaleString());
        }
        $('.amount-btn').on('click', function () {
            $(this).addClass('active').siblings().removeClass('active');
            $('#donateAmount').val($(this).data('amount'));
            updateTotal();
        });
        $('#donateAmount').on('input', function () {
            $('.amount-btn').removeClass('active');
            $('.amount-btn[data-amount="' + $(this).val() + '"]').addClass('active');
            updateTotal();
        });

        /* ---------- Star rating picker ---------- */
        $('.star-picker').each(function () {
            var $p = $(this), $stars = $p.find('i');
            function paint(n) {
                $stars.each(function () {
                    var on = $(this).data('v') <= n;
                    $(this).toggleClass('fa-solid', on).toggleClass('fa-regular', !on);
                });
            }
            $stars.on('mouseenter', function () { paint($(this).data('v')); })
                  .on('click', function () { $p.data('value', $(this).data('v')); paint($(this).data('v')); });
            $p.on('mouseleave', function () { paint($p.data('value')); });
        });

        /* ---------- Form validation ---------- */
        var emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        function validate($form) {
            var ok = true;
            $form.find('[required]').each(function () {
                var $f = $(this), val = $.trim($f.val());
                var bad = !val || ($f.attr('type') === 'email' && !emailRe.test(val));
                $f.toggleClass('is-invalid', bad);
                if (bad) ok = false;
            });
            return ok;
        }
        function showMsg($el, text, success) {
            $el.removeClass('msg-success msg-error').addClass(success ? 'msg-success' : 'msg-error').hide().text(text).fadeIn(300);
        }
        $(document).on('input', '.is-invalid', function () { $(this).removeClass('is-invalid'); });

        $('#donateForm').on('submit', function (e) {
            e.preventDefault();
            var $f = $(this), $msg = $f.find('.form-msg');
            var amount = parseFloat($('#donateAmount').val()) || 0;
            if (!validate($f) || amount <= 0) { showMsg($msg, 'Please enter a valid amount, name and email.', false); return; }
            showMsg($msg, 'Thank you! Your donation of $' + amount.toLocaleString() + ' to "' + $('#donateCause').val() + '" was received.', true);
            this.reset();
            $('.amount-btn').removeClass('active').filter('[data-amount="25"]').addClass('active');
            $('#donateAmount').val(25);
            updateTotal();
        });

        /* Every other form: class "js-form", thank-you text in data-success */
        $('form.js-form').on('submit', function (e) {
            e.preventDefault();
            var $f = $(this);
            var $msg = $f.find('.form-msg');
            if (!$msg.length) { $msg = $('.form-msg[data-for="' + this.id + '"]'); }
            if (!validate($f)) { showMsg($msg, 'Please fill in all required fields.', false); return; }
            showMsg($msg, $f.data('success') || 'Thank you!', true);
            this.reset();
            $f.find('.star-picker').data('value', 0).find('i').removeClass('fa-solid').addClass('fa-regular');
        });

        /* FAQ: highlight the open question */
        $('.faq-list .collapse').on('show.bs.collapse', function () { $(this).closest('.faq-item').addClass('open'); })
                                .on('hide.bs.collapse', function () { $(this).closest('.faq-item').removeClass('open'); });

        /* ---------- Back to top ---------- */
        $('#backToTop').on('click', function (e) {
            e.preventDefault();
            $('html, body').animate({ scrollTop: 0 }, 700);
        });

        onScroll();
    });

})(jQuery);
