/* =========================================================
   Humanity - Shop: cart kept in this browser (localStorage)
   Demo only: no real payment is taken.
   ========================================================= */
(function ($) {
    'use strict';

    var KEY = 'humanity_cart', COUPON_KEY = 'humanity_coupon', SHIP_KEY = 'humanity_shipping';
    var COUPONS = { HUMANITY10: 0.10, GIVE20: 0.20 };   // demo coupon codes

    function load(key, fallback) {
        try { var v = localStorage.getItem(key); return v === null ? fallback : JSON.parse(v); } catch (e) { return fallback; }
    }
    function save(key, val) { try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) { /* storage blocked */ } }
    function money(n) { return '$' + n.toFixed(2); }

    // First visit: start with two demo items, like the original template
    if (load('humanity_cart_seeded', false) === false) {
        save(KEY, [
            { id: 'p3', name: 'Kindness Hoodie', price: 34.99, img: 'images/products/p3-kindness-hoodie.svg', qty: 1 },
            { id: 'p4', name: 'Volunteer White Tee', price: 24.00, img: 'images/products/p4-volunteer-white-tee.svg', qty: 2 }
        ]);
        save('humanity_cart_seeded', true);
    }

    var cart = load(KEY, []);
    function persist() { save(KEY, cart); }

    function totals() {
        var sub = 0;
        $.each(cart, function (_, it) { sub += it.price * it.qty; });
        var code = load(COUPON_KEY, ''), rate = COUPONS[code] || 0;
        var discount = sub * rate;
        var ship = cart.length ? Number(load(SHIP_KEY, 0)) : 0;
        return { sub: sub, discount: discount, ship: ship, total: sub - discount + ship, code: code };
    }

    function renderTotals() {
        var t = totals();
        $('[data-total="subtotal"]').text(money(t.sub));
        $('[data-total="discount"]').text('-' + money(t.discount));
        $('.discount-row').toggle(t.discount > 0);
        $('[data-total="shipping"]').text(t.ship ? money(t.ship) : 'Free Shipping');
        $('[data-total="total"]').text(money(t.total));
    }

    /* ---------- Add to cart (shop grid, related products, single product) ---------- */
    var toastTimer;
    $(document).on('click', '.add-to-cart', function () {
        var $b = $(this), id = $b.data('id');
        var qty = $b.hasClass('with-qty') ? Math.max(1, parseInt($('.qty-input').val(), 10) || 1) : 1;
        var found = false;
        $.each(cart, function (_, it) { if (it.id === id) { it.qty += qty; found = true; } });
        if (!found) { cart.push({ id: id, name: $b.data('name'), price: Number($b.data('price')), img: $b.data('img'), qty: qty }); }
        persist();
        $('.cart-toast .ct-text').text(qty + ' x ' + $b.data('name') + ' added to your cart.');
        $('.cart-toast').addClass('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(function () { $('.cart-toast').removeClass('show'); }, 3500);
    });

    /* ---------- Quantity spinner (single product) ---------- */
    $('.qty-up').on('click', function () { var $i = $(this).closest('.qty').find('input'); $i.val((parseInt($i.val(), 10) || 1) + 1); });
    $('.qty-down').on('click', function () { var $i = $(this).closest('.qty').find('input'); $i.val(Math.max(1, (parseInt($i.val(), 10) || 1) - 1)); });

    /* ---------- Pincode check ---------- */
    $('.pin-check').on('submit', function () {
        var pin = $.trim($(this).find('input').val());
        $('.pin-msg').text(/^\d{4,6}$/.test(pin) ? 'Good news! Delivery to ' + pin + ' in 4-10 days.' : 'Please enter a valid pincode (4-6 digits).')
                     .toggleClass('bad', !/^\d{4,6}$/.test(pin));
    });

    /* ---------- Review rating groups ---------- */
    $('.rate-group').on('click', function () { $(this).addClass('active').siblings('.rate-group').removeClass('active'); });

    /* ---------- Shop page: search, category, price filter ---------- */
    var $grid = $('#shopGrid');
    if ($grid.length) {
        var cat = '';
        var applyShop = function () {
            var q = $.trim($('.shop-search input').val()).toLowerCase();
            var lo = Number($('.pr-low').val()), hi = Number($('.pr-high').val()), shown = 0;
            $grid.find('.shop-item').each(function () {
                var $p = $(this), price = Number($p.data('price'));
                var ok = (!cat || $p.data('cat') === cat) && price >= lo && price <= hi && (!q || String($p.data('name')).indexOf(q) > -1);
                $p.toggle(ok);
                if (ok) { shown++; $p.find('.reveal').addClass('visible'); }
            });
            $('.shop-empty').toggleClass('show', shown === 0);
        };
        $('.shop-search').on('submit', applyShop).find('input').on('input', applyShop);
        $('.shop-cats a').on('click', function (e) {
            e.preventDefault();
            cat = $(this).data('shop-cat') || '';
            $('.shop-cats a').removeClass('active'); $(this).addClass('active');
            applyShop();
        });
        $('.price-filter').on('click', applyShop);
    }

    /* ---------- Price range slider (two handles) ---------- */
    $('.price-range').each(function () {
        var $r = $(this), min = Number($r.data('min')), max = Number($r.data('max'));
        var $lo = $r.find('.pr-low'), $hi = $r.find('.pr-high');
        function paint() {
            var a = Number($lo.val()), b = Number($hi.val());
            if (a > b - 1) { if (this === $lo[0]) { $lo.val(b - 1); a = b - 1; } else { $hi.val(a + 1); b = a + 1; } }
            $r.find('.pr-fill').css({ left: (a - min) / (max - min) * 100 + '%', right: (max - b) / (max - min) * 100 + '%' });
            $r.closest('.cs-widget').find('.pr-label').text('$' + a + ' - $' + b);
        }
        $lo.add($hi).on('input', paint);
        paint.call($lo[0]);
    });

    /* ---------- Cart page ---------- */
    function renderCart() {
        var $body = $('#cartBody');
        if (!$body.length) return;
        $body.empty();
        $.each(cart, function (i, it) {
            $body.append(
                '<tr data-i="' + i + '">' +
                '<td><div class="ct-product"><img src="' + it.img + '" alt=""><a href="shop-single.html">' + $('<span>').text(it.name).html() + '</a></div></td>' +
                '<td><div class="qty"><input type="number" min="1" value="' + it.qty + '" class="cart-qty" aria-label="Quantity"><span class="qty-btns"><button type="button" class="qty-up" aria-label="More">+</button><button type="button" class="qty-down" aria-label="Less">&minus;</button></span></div></td>' +
                '<td><div class="avail"><i class="fa-solid fa-check"></i><span>Item(s)<br>Available Now</span></div></td>' +
                '<td class="muted">' + money(it.price) + '</td>' +
                '<td class="orange">' + money(it.price * it.qty) + '</td>' +
                '<td><button type="button" class="remove-item" aria-label="Remove ' + $('<span>').text(it.name).html() + '"><i class="fa-solid fa-xmark"></i></button></td>' +
                '</tr>');
        });
        $('#cartEmpty').toggle(cart.length === 0);
        $('.cart-table').toggle(cart.length > 0);
        renderTotals();
    }

    $(document).on('click', '#cartBody .qty-up, #cartBody .qty-down', function () {
        var i = $(this).closest('tr').data('i');
        cart[i].qty = Math.max(1, cart[i].qty + ($(this).hasClass('qty-up') ? 1 : -1));
        persist(); renderCart();
    });
    $(document).on('change', '#cartBody .cart-qty', function () {
        var i = $(this).closest('tr').data('i');
        cart[i].qty = Math.max(1, parseInt($(this).val(), 10) || 1);
        persist(); renderCart();
    });
    $(document).on('click', '.remove-item', function () {
        var $tr = $(this).closest('tr');
        $tr.fadeOut(250, function () { cart.splice($tr.data('i'), 1); persist(); renderCart(); });
    });
    $('#updateCart').on('click', function () { renderCart(); });

    $('#couponForm').on('submit', function () {
        var code = $.trim($(this).find('input').val()).toUpperCase();
        if (COUPONS[code]) {
            save(COUPON_KEY, code);
            $(this).find('.coupon-msg').removeClass('bad').text('Coupon applied: ' + (COUPONS[code] * 100) + '% off.');
        } else {
            save(COUPON_KEY, '');
            $(this).find('.coupon-msg').addClass('bad').text('That coupon code is not valid. Try HUMANITY10.');
        }
        renderTotals();
    });

    $('#shipCountry').val(String(load(SHIP_KEY, 0)));
    $('#shipForm').on('submit', function () { save(SHIP_KEY, Number($('#shipCountry').val())); renderTotals(); });

    /* ---------- Checkout page ---------- */
    function renderSummary() {
        var $b = $('#summaryBody');
        if (!$b.length) return;
        $b.empty();
        if (!cart.length) { $b.append('<tr><td colspan="3">Your cart is empty. <a href="shop.html">Go to the shop</a></td></tr>'); }
        $.each(cart, function (_, it) {
            $b.append('<tr><td><div class="ct-product"><img src="' + it.img + '" alt="">' + $('<span>').text(it.name).html() + '</div></td><td><span class="qty-box">' + it.qty + '</span></td><td class="orange">' + money(it.price * it.qty) + '</td></tr>');
        });
        renderTotals();
    }

    $('#shipDifferent').on('change', function () {
        $('.ship-fields').toggleClass('open', this.checked).find('input, select').prop('required', this.checked);
    }).trigger('change');

    $('#checkoutForm').on('submit', function (e) {
        e.preventDefault();
        var ok = true, $f = $(this);
        $f.find('[required]').filter(':visible').each(function () {
            var v = $.trim($(this).val()), bad = !v || ($(this).attr('type') === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v));
            $(this).toggleClass('is-invalid', bad); if (bad) ok = false;
        });
        var $msg = $f.find('.form-msg').removeClass('msg-success msg-error');
        if (!cart.length) { $msg.addClass('msg-error').text('Your cart is empty.'); return; }
        if (!ok) { $msg.addClass('msg-error').text('Please fill in all required fields.'); return; }
        var t = totals(), id = 'HM' + Date.now().toString().slice(-6);
        $msg.addClass('msg-success').text('Thank you! Order ' + id + ' (' + money(t.total) + ') was placed. This is a demo, so no payment was taken.');
        cart = []; persist(); save(COUPON_KEY, ''); renderSummary();
    });

    renderCart();
    renderSummary();
    renderTotals();

})(jQuery);

/* ---------- Single product: hover zoom ---------- */
(function ($) {
    'use strict';
    $('.zoom-box').on('mousemove', function (e) {
        var o = $(this).offset();
        var x = (e.pageX - o.left) / $(this).width() * 100, y = (e.pageY - o.top) / $(this).height() * 100;
        $(this).find('img').css({ 'transform-origin': x + '% ' + y + '%', transform: 'scale(2)' });
    }).on('mouseleave', function () { $(this).find('img').css({ transform: 'scale(1)' }); });
})(jQuery);
