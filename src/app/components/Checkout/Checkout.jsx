'use client';
import { useRouter } from 'next/navigation';

import { useState, useEffect, useRef } from 'react';

import { validateForm } from '../../utils/validationContactForm';
import { getSessionId } from '../../utils/session';
import { getBackendBaseUrl } from '../../utils/backendUrl';
import PhoneInput from 'react-phone-input-2';
import 'react-phone-input-2/lib/style.css';
import { FiUser, FiMail, FiPhone, FiTruck, FiCreditCard, FiMessageSquare } from "react-icons/fi";
import { useLanguage } from '../../Functions/useLanguage';
import { resolveCityQueryForNovaPoshta } from '../../utils/cityNameMap';

import OrderSummary from "../OrderSummary/OrderSummary"
export default function Checkout() {
  const router = useRouter();
  const { translateList } = useLanguage();
  const rawCheckout = translateList("home", "checkoutPage");
  const t =
    rawCheckout && typeof rawCheckout === "object" ? rawCheckout : {};
  const checkoutTranslations = t;
  const fill = (template, vars) =>
    Object.entries(vars).reduce(
      (s, [k, v]) => String(s).replace(`{${k}}`, String(v)),
      template || ""
    );

  const [isSubmittingPayment, setIsSubmittingPayment] = useState(false);
  // React's state update is async, so a rapid double-click can fire the
  // handler twice before the re-render disables the button. A ref flips
  // synchronously, so it's the actual guard; state only drives the UI.
  const isSubmittingRef = useRef(false);
  const [deliveryMethod, setDeliveryMethod] = useState('');
  const [cityQuery, setCityQuery] = useState('');
  const [filteredCities, setFilteredCities] = useState([]);
  const [selectedCityRef, setSelectedCityRef] = useState('');
  const [warehouses, setWarehouses] = useState([]);
  const [warehouseQuery, setWarehouseQuery] = useState('');
  const [isWarehouseListOpen, setIsWarehouseListOpen] = useState(false);

  const [selectedWarehouse, setSelectedWarehouse] = useState('');
const [selectedWarehouseRef, setSelectedWarehouseRef] = useState('');

  const [paymentType, setPaymentType] = useState('');
  const [total, setTotal] = useState(0);
  const [onlinePaymentMethod, setOnlinePaymentMethod] = useState('');

  const [errors, setErrors] = useState({});

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [patronymic, setPatronymic] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [comment, setComment] = useState('');

  const [sessionId, setSessionId] = useState('');
  useEffect(() => {
    const id = getSessionId();
    setSessionId(id);
  }, []);

  // Відновлюємо чернетку форми, якщо користувач повернувся назад зі сторінки оплати
  const [isDraftRestored, setIsDraftRestored] = useState(false);
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('checkoutDraft') || 'null');
      if (saved) {
        setFirstName(saved.firstName || '');
        setLastName(saved.lastName || '');
        setPatronymic(saved.patronymic || '');
        setEmail(saved.email || '');
        setPhone(saved.phone || '');
        setComment(saved.comment || '');
        setDeliveryMethod(saved.deliveryMethod || '');
        setCityQuery(saved.cityQuery || '');
        setSelectedCityRef(saved.selectedCityRef || '');
        setSelectedWarehouse(saved.selectedWarehouse || '');
        setSelectedWarehouseRef(saved.selectedWarehouseRef || '');
        setWarehouseQuery(saved.selectedWarehouse || '');
        setPaymentType(saved.paymentType || '');
        setOnlinePaymentMethod(saved.onlinePaymentMethod || '');
        if (saved.selectedCityRef && saved.deliveryMethod === 'nova-poshta') {
          fetchWarehouses(saved.selectedCityRef);
        }
      }
    } catch (e) {
      console.warn('Не вдалося відновити чернетку форми:', e);
    } finally {
      setIsDraftRestored(true);
    }
  }, []);

  useEffect(() => {
    if (!isDraftRestored) return;
    const draft = {
      firstName, lastName, patronymic, email, phone, comment,
      deliveryMethod, cityQuery, selectedCityRef,
      selectedWarehouse, selectedWarehouseRef,
      paymentType, onlinePaymentMethod,
    };
    localStorage.setItem('checkoutDraft', JSON.stringify(draft));
  }, [
    isDraftRestored, firstName, lastName, patronymic, email, phone, comment,
    deliveryMethod, cityQuery, selectedCityRef,
    selectedWarehouse, selectedWarehouseRef,
    paymentType, onlinePaymentMethod,
  ]);

  useEffect(() => {
    const amount = localStorage.getItem('totalAmount');
    if (amount) setTotal(Number(amount));
  }, []);

  const prepayAmount = (total * 0.1).toFixed(2);
  const BACKEND_URL = getBackendBaseUrl();

  const searchSettlements = async (apiKey, query) => {
    const response = await fetch('https://api.novaposhta.ua/v2.0/json/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        apiKey,
        modelName: 'Address',
        calledMethod: 'searchSettlements',
        methodProperties: { CityName: query, Limit: 10 }
      })
    });
    const data = await response.json();
    return data.data?.[0]?.Addresses || [];
  };

  const fetchNovaPoshtaCities = async (query) => {
    const apiKey = process.env.NEXT_PUBLIC_NP_API_KEY;
    try {
      // Nova Poshta only matches Ukrainian/Russian spellings — try the
      // translated name too so "Odessa"/"Kyiv" etc. still find results.
      const translatedQuery = resolveCityQueryForNovaPoshta(query);
      const results = await searchSettlements(apiKey, translatedQuery);
      if (results.length || translatedQuery === query) {
        return results;
      }
      return await searchSettlements(apiKey, query);
    } catch (error) {
      console.error('Помилка при запиті до Нової Пошти:', error);
      return [];
    }
  };

  const fetchWarehouses = async (cityRef) => {
    const apiKey = process.env.NEXT_PUBLIC_NP_API_KEY;
    try {
      const response = await fetch('https://api.novaposhta.ua/v2.0/json/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          apiKey,
          modelName: 'AddressGeneral',
          calledMethod: 'getWarehouses',
          methodProperties: { CityRef: cityRef, Limit: 400 }
        })
      });
      const data = await response.json();
      setWarehouses(data.data || []);
    } catch (error) {
      console.error('Помилка при отриманні відділень:', error);
    }
  };

  const handleCityInput = async (e) => {
    const value = e.target.value;
    setCityQuery(value);
    setSelectedCityRef('');
    setWarehouses([]);
    setWarehouseQuery('');
    setSelectedWarehouseRef('');
    setSelectedWarehouse('');

    if (value.length < 2) {
      setFilteredCities([]);
      return;
    }

    let results = [];
    if (deliveryMethod === 'nova-poshta') {
      results = await fetchNovaPoshtaCities(value);
    } else if (deliveryMethod === 'ukr-poshta' || deliveryMethod === 'courier') {
        setFilteredCities([]);
   
    }
    setFilteredCities(results);
  };

  const handleCitySelect = (city) => {
    if (deliveryMethod === 'nova-poshta') {
      setCityQuery(city.Present);
      setFilteredCities([]);
      setSelectedCityRef(city.DeliveryCity);
      fetchWarehouses(city.DeliveryCity);
    } else {
      setCityQuery(city.display_name || city.name);
      setFilteredCities([]);
    }
  };
const showLoader = (message = 'Переходимо на оплату...') => {
  const loaderOverlay = document.createElement('div');
  loaderOverlay.style.position = 'fixed';
  loaderOverlay.style.top = 0;
  loaderOverlay.style.left = 0;
  loaderOverlay.style.width = '100%';
  loaderOverlay.style.height = '100%';
  loaderOverlay.style.backgroundColor = 'rgba(0, 0, 0, 0.5)';
  loaderOverlay.style.display = 'flex';
  loaderOverlay.style.flexDirection = 'column';
  loaderOverlay.style.alignItems = 'center';
  loaderOverlay.style.justifyContent = 'center';
  loaderOverlay.style.zIndex = 9999;

  loaderOverlay.innerHTML = `
    <div style="color: white; font-size: 20px; margin-bottom: 20px;">${message}</div>
    <div style="border: 5px solid #f3f3f3; border-top: 5px solid #3498db; border-radius: 50%; width: 50px; height: 50px; animation: spin 1s linear infinite;"></div>
    <style>
      @keyframes spin {
        0% { transform: rotate(0deg); }
        100% { transform: rotate(360deg); }
      }
    </style>
  `;

  document.body.appendChild(loaderOverlay);
};
const handleWayforpayClick = async () => {
  console.log('🟡 Клік по кнопці WayForPay');

  if (isSubmittingRef.current) return; // захист від подвійного кліку / повторної відправки

  const formValues = { firstName, lastName, email, phone };
  const validationErrors = validateForm(formValues);
  if (Object.keys(validationErrors).length > 0) {
    setErrors(validationErrors);
    console.warn('⚠️ Помилки у формі:', validationErrors);
    return;
  }

  isSubmittingRef.current = true;
  setIsSubmittingPayment(true);

  const order = {
    firstName,
    lastName,
    patronymic,
    email,
    phone,
    deliveryMethod,
    city: cityQuery,
    warehouse: selectedWarehouse,
    warehouseRef: selectedWarehouseRef,
    comment,
    total: Number(String(total).replace(/[^\d.]/g, '')),
    prepay: paymentType === 'prepay',
    paymentMethod: 'wayforpay',
    paymentType,
    sessionId,
  };

  try {
    // 1️⃣ Зберігаємо замовлення у БД і отримуємо orderId
    const orderRes = await fetch(`${BACKEND_URL}/api/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(order)
    });
    if (!orderRes.ok) throw new Error('Не вдалося зберегти замовлення');
    const savedOrder = await orderRes.json();
    const orderId = savedOrder._id || savedOrder.id; // залежно від бекенду

    // 2️⃣ Отримуємо форму WayForPay
    const res = await fetch(`${BACKEND_URL}/api/payments/wayforpay`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        order: { ...order, orderId },
        paymentType,
        serverUrl: `${BACKEND_URL}/api/payments/wayforpay/callback`
      }),
    });

    if (!res.ok) throw new Error('WayForPay не відповідає');

    const { url, params } = await res.json();

    // 3️⃣ Створюємо форму для редиректу
    const form = document.createElement('form');
    form.action = url;
    form.method = 'POST';

    Object.entries(params).forEach(([key, value]) => {
      if (Array.isArray(value)) {
        value.forEach((v) => {
          const input = document.createElement('input');
          input.type = 'hidden';
          input.name = key;
          input.value = v;
          form.appendChild(input);
        });
      } else {
        const input = document.createElement('input');
        input.type = 'hidden';
        input.name = key;
        input.value = value;
        form.appendChild(input);
      }
    });

    document.body.appendChild(form);

    // 4️⃣ Перед відправкою на оплату зберігаємо orderId у localStorage
    localStorage.setItem('currentOrderId', orderId);

    // 5️⃣ Відправляємо форму на WayForPay
    form.submit();

    // 6️⃣ Після повернення з WayForPay — користувач потрапить на /payment-success
    //    Це налаштовується на бекенді у successUrl:
    // successUrl: `${process.env.NEXT_PUBLIC_FRONTEND_URL}/payment-success?order=${orderId}`

  } catch (error) {
    console.error('❌ Помилка під час ініціації оплати:', error);
    alert('Не вдалося ініціювати оплату через WayForPay.');
    isSubmittingRef.current = false;
    setIsSubmittingPayment(false);
  }
};

  const saveOrder = async (order) => {
    const res = await fetch(`${BACKEND_URL}/api/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(order)
    });

    if (!res.ok) throw new Error('Не вдалося зберегти замовлення');
    const saved = await res.json();
    console.log('✅ Замовлення збережено:', saved);
  };
  const handleSubmit = async (e) => {
  e.preventDefault();

  const formValues = { firstName, lastName, email, phone };
  const validationErrors = validateForm(formValues);

  if (Object.keys(validationErrors).length > 0) {
    setErrors(validationErrors);
    return;
  }

  setErrors({});

  const order = {
    firstName,
    lastName,
    patronymic,
    email,
    phone,
    deliveryMethod,
    city: cityQuery,
    warehouse: selectedWarehouse,
    warehouseRef: selectedWarehouseRef, // (за потреби)
    comment,
    total: Number(String(total).replace(/[^\d.]/g, '')),
    prepay: paymentType === 'half',               // ✅ виправлено
    paymentMethod: onlinePaymentMethod || 'cod',
    sessionId,
  };

  try {
    // Онлайн-оплата потрібна і для full, і для half
    if (paymentType === 'full' || paymentType === 'half') {
      if (!onlinePaymentMethod) {
        alert('Будь ласка, оберіть метод онлайн-оплати');
        return;
      }

      localStorage.setItem('pendingOrder', JSON.stringify(order));

      if (onlinePaymentMethod === 'stripe') {
        await handleStripePayment();
      } else if (onlinePaymentMethod === 'liqpay') {
        await handleLiqPayPayment(order);
      } else if (onlinePaymentMethod === 'fondy') {
        await handleFondyPayment(order);
      } else if (onlinePaymentMethod === 'wayforpay') {
        // ✅ Використовуємо твою оновлену функцію, яка створює замовлення і редиректить
        await handleWayforpayClick();
        return;
      }
    } else {
      // Оформлення без онлайн-оплати
      await saveOrder(order);
      alert('Замовлення оформлено! Очікуйте дзвінка 📞');
    }
  } catch (error) {
    console.error('❌ Помилка при обробці замовлення:', error);
    if (error instanceof Response) {
      const errText = await error.text();
      alert(`Помилка з сервера: ${errText}`);
    } else {
      alert(`Не вдалося оформити замовлення. ${error.message || ''}`);
    }
  }
};

  const resetForm = () => {
    setFirstName('');
    setLastName('');
    setPatronymic('');
    setEmail('');
    setPhone('');
    setComment('');
    setDeliveryMethod('');
    setCityQuery('');
    setFilteredCities([]);
    setSelectedCityRef('');
    setWarehouses([]);
    setSelectedWarehouse('');
    setPaymentType('');
    setOnlinePaymentMethod('');
    setErrors({});
    localStorage.removeItem('checkoutDraft');
  };
  
  const handleOrderWithoutPayment = async () => {
    if (isSubmittingRef.current) return;

    const formValues = { firstName, lastName, email, phone };
    const validationErrors = validateForm(formValues);

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    isSubmittingRef.current = true;
    setIsSubmittingPayment(true);

    const order = {
      firstName,
      lastName,
      patronymic,
      email,
      phone,
      deliveryMethod,
      city: cityQuery,
      warehouse: selectedWarehouse,
      comment,
      total: Number(String(total).replace(/[^\d.]/g, '')),
      prepay: false,
      paymentMethod: 'no-payment',
      sessionId,
    };

    try {
      // Надсилаємо на бекенд (наприклад, у базу і на email)
      const res = await fetch(`${BACKEND_URL}/api/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(order),
      });

      if (!res.ok) throw new Error('Не вдалося надіслати замовлення без оплати');

      alert('✅ Ваше замовлення прийнято! Очікуйте дзвінка 📞');
      resetForm(); // 🧹 Очищення форми
    } catch (error) {
      console.error('❌ Помилка при замовленні без оплати:', error);
      alert('Помилка при оформленні. Спробуйте пізніше.');
    } finally {
      isSubmittingRef.current = false;
      setIsSubmittingPayment(false);
    }
  };

  const handleCryptoPayment = async () => {
    if (isSubmittingRef.current) return;

    const formValues = { firstName, lastName, email, phone };
    const validationErrors = validateForm(formValues);

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    isSubmittingRef.current = true;
    setIsSubmittingPayment(true);

    const order = {
      firstName,
      lastName,
      patronymic,
      email,
      phone,
      deliveryMethod,
      city: cityQuery,
      warehouse: selectedWarehouse,
      warehouseRef: selectedWarehouseRef,
      comment,
      total: Number(String(total).replace(/[^\d.]/g, '')),
      prepay: false,
      paymentMethod: 'crypto',
      sessionId,
    };

    try {
      console.log('🔐 Submitting crypto payment order with sessionId:', sessionId);

      // Save order to database - backend will fetch cart items from MongoDB
      const orderRes = await fetch(`${BACKEND_URL}/api/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(order),
      });

      if (!orderRes.ok) {
        const errorText = await orderRes.text();
        console.error('❌ Order save failed:', errorText);
        throw new Error('Failed to save order');
      }
      
      const savedOrder = await orderRes.json();
      console.log('✅ Order saved:', savedOrder);
      
      const orderId = savedOrder._id || savedOrder.id;
      
      // Get cart items from backend response (backend fetches from MongoDB by sessionId)
      const cartItems = savedOrder.items || savedOrder.cartItems || [];
      console.log('🛒 Cart items from backend:', cartItems);
      
      if (cartItems.length === 0) {
        console.warn('⚠️ No cart items returned from backend. Check MongoDB CartItem collection for sessionId:', sessionId);
      }

      // Send crypto payment email with cart items from backend
      const emailRes = await fetch('/api/sendCryptoEmail', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...order,
          orderId,
          cartItems, // Cart items from backend MongoDB query
        }),
      });

      if (!emailRes.ok) {
        console.error('⚠️ Email send failed, but order was saved');
      } else {
        console.log('✅ Crypto payment email sent successfully');
      }

      alert(checkoutTranslations.cryptoSuccess || '✅ Ваше замовлення прийнято! Ми зв\'яжемося з вами найближчим часом для отримання реквізитів криптовалютного платежу.');
      resetForm();
      
      // Clear cart
      localStorage.removeItem('totalAmount');
      
    } catch (error) {
      console.error('❌ Error with crypto payment order:', error);
      alert(checkoutTranslations.cryptoError || 'Помилка при оформленні замовлення. Спробуйте пізніше.');
    } finally {
      isSubmittingRef.current = false;
      setIsSubmittingPayment(false);
    }
  };
  
 
  return (
  

<div className="p-6 mt-8 sm:max-w-5xl xl:max-w-6xl mx-auto bg-[#fdfcf7]  dark:bg-zinc-900 rounded-xl shadow-md space-y-6">
  <h1 className="text-3xl font-normal mb-6 text-gray-800 dark:text-white">
    {t.title || "Checkout"}
  </h1>

  {/* ПІДСУМОК */}
  <div className="md:flex gap-6">
    <div className="md:w-2/3 space-y-6">

      {/* ІМʼЯ / ПРІЗВИЩЕ / ПО БАТЬКОВІ */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: t.firstName || "First name", value: firstName, setter: setFirstName, error: errors.firstName, icon: <FiUser /> },
          { label: t.lastName || "Last name", value: lastName, setter: setLastName, error: errors.lastName, icon: <FiUser /> },
          { label: t.patronymic || "Patronymic", value: patronymic, setter: setPatronymic, error: null, icon: <FiUser /> }
        ].map(({ label, value, setter, error, icon }, idx) => (
          <div key={idx} className="relative">
            <span className="absolute left-3 top-3 text-gray-400">{icon}</span>
            <input
              value={value}
              onChange={(e) => setter(e.target.value)}
              placeholder={label}
              className="pl-10 p-3 border rounded-lg w-full bg-white dark:bg-zinc-800 text-gray-800 dark:text-white placeholder:text-gray-400 placeholder:opacity-70 border-gray-300 dark:border-zinc-600 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
            />
            {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
          </div>
        ))}
      </div>

      {/* EMAIL */}
      <div className="relative">
        <span className="absolute left-3 top-3 text-gray-400"><FiMail /></span>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email"
          className="pl-10 w-full p-3 border rounded-lg bg-white dark:bg-zinc-800 text-gray-800 dark:text-white placeholder:text-gray-400 placeholder:opacity-70 border-gray-300 dark:border-zinc-600 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
        />
        {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email}</p>}
      </div>

      {/* ТЕЛЕФОН */}
      <label className="block font-normal text-gray-700 dark:text-white mt-4">
        {t.phone || "Phone"}
      </label>
      <PhoneInput
        country={'ua'}
        value={phone}
        onChange={phone => setPhone(phone)}
        inputClass="!w-full  !border !rounded-lg !text-gray-800 dark:!text-white dark:!bg-zinc-800 !border-gray-300 dark:!border-zinc-600"
        containerClass="w-full"
        inputStyle={{ width: '100%' }}
        specialLabel=""
        enableSearch
        preferredCountries={['ua', 'pl', 'cz', 'de']}
      />
      {errors.phone && <p className="text-red-500 text-sm mt-1">{errors.phone}</p>}

      {/* СПОСІБ ДОСТАВКИ — КНОПКИ */}
      <div>
        <label className="block mb-1 font-normal text-gray-700 dark:text-white flex items-center gap-2">
          <FiTruck /> {t.deliveryMethod || "Delivery method"}
        </label>
        <div className="flex flex-wrap gap-2">
          {[
            { value: 'nova-poshta', label: t.novaPoshta || 'Nova Poshta' },
            { value: 'ukr-poshta', label: t.ukrPoshta || 'Ukrposhta' },
            { value: 'courier', label: t.courier || 'Courier' }
          ].map(({ value, label }) => (
            <button
              key={value}
              type="button"
              onClick={() => setDeliveryMethod(value)}
              className={`px-4 py-2 rounded-lg border transition ${
                deliveryMethod === value
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 dark:bg-zinc-700 text-gray-700 dark:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* МІСТО + ВІДДІЛЕННЯ */}
      {deliveryMethod === 'nova-poshta' && (
        <>
          <div className="mt-4">
            <label className="block mb-1 font-normal text-gray-700 dark:text-white">
              {t.settlement || "City / settlement"}
            </label>
            <input
              type="text"
              value={cityQuery}
              onChange={handleCityInput}
              placeholder={t.settlementPlaceholder || "Start typing the name"}
              className="w-full p-3 border rounded-lg bg-white dark:bg-zinc-800 text-gray-800 dark:text-white border-gray-300 dark:border-zinc-600"
            />
            {filteredCities.length > 0 && (
              <ul className="mt-2 border rounded shadow bg-white dark:bg-zinc-800 max-h-40 overflow-auto z-10 relative">
                {filteredCities.map((city, idx) => (
                  <li
                    key={idx}
                    onClick={() => handleCitySelect(city)}
                    className="p-2 hover:bg-gray-100 dark:hover:bg-zinc-400 cursor-pointer"
                  >
                    {city.Present}
                  </li>
                ))}
              </ul>
            )}
          </div>

          {warehouses.length > 0 && (
            <div className="mt-4 relative">
              <label className="block mb-1 font-normal text-gray-700 dark:text-white">
                {t.warehouse || "Branch"}
              </label>
              <input
                type="text"
                value={warehouseQuery}
                onChange={(e) => {
                  setWarehouseQuery(e.target.value);
                  setSelectedWarehouseRef('');
                  setSelectedWarehouse('');
                  setIsWarehouseListOpen(true);
                }}
                onFocus={() => setIsWarehouseListOpen(true)}
                onBlur={() => setTimeout(() => setIsWarehouseListOpen(false), 150)}
                placeholder={t.warehousePlaceholder || "Select a branch"}
                className="w-full p-3 border rounded-lg bg-white dark:bg-zinc-800 text-gray-800 dark:text-white border-gray-300 dark:border-zinc-600"
              />
              {isWarehouseListOpen && (
                <ul className="mt-2 border rounded shadow bg-white dark:bg-zinc-800 max-h-60 overflow-auto z-10 relative">
                  {warehouses
                    .filter((wh) =>
                      wh.Description.toLowerCase().includes(warehouseQuery.toLowerCase())
                    )
                    .slice(0, 50)
                    .map((wh) => (
                      <li
                        key={wh.Ref}
                        onMouseDown={() => {
                          setSelectedWarehouseRef(wh.Ref);
                          setSelectedWarehouse(wh.Description);
                          setWarehouseQuery(wh.Description);
                          setIsWarehouseListOpen(false);
                        }}
                        className="p-2 hover:bg-gray-100 dark:hover:bg-zinc-400 cursor-pointer"
                      >
                        {wh.Description}
                      </li>
                    ))}
                  {warehouses.filter((wh) =>
                    wh.Description.toLowerCase().includes(warehouseQuery.toLowerCase())
                  ).length === 0 && (
                    <li className="p-2 text-gray-500 dark:text-gray-300">
                      {t.noBranchFound || "No branch found"}
                    </li>
                  )}
                </ul>
              )}
            </div>
          )}
        </>
      )}

      {(deliveryMethod === 'ukr-poshta' || deliveryMethod === 'courier') && (
        <div className="mt-4">
          <label className="block mb-1 font-normal text-gray-700 dark:text-white">
            {t.settlement || "City / settlement"}
          </label>
          <input
            type="text"
            value={cityQuery}
            onChange={(e) => setCityQuery(e.target.value)}
            placeholder={t.settlementManual || "Enter the settlement manually"}
            className="w-full p-3 border rounded-lg bg-white dark:bg-zinc-800 text-gray-800 dark:text-white border-gray-300 dark:border-zinc-600"
          />
        </div>
      )}

      {/* КОМЕНТАР */}
      <div className="mt-4">
        <label className="block mb-1 font-normal text-gray-700 dark:text-white flex items-center gap-1">
          <FiMessageSquare /> 
        </label>
        <textarea
          rows={3}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder={t.commentPlaceholder || "Order comment"}
          className="w-full p-3 border rounded-lg bg-white dark:bg-zinc-800 text-gray-800 dark:text-white border-gray-300 dark:border-zinc-600"
        />
      </div>

      {/* ОПЛАТА */}
      <div className="space-y-3">
        <label className="block font-normal text-gray-700 dark:text-white">
          {t.paymentType || "Payment type"}
        </label>
        <label className="flex items-center space-x-2">
          <input type="radio" name="payment" value="full" checked={paymentType === 'full'} onChange={() => { setPaymentType('full'); setOnlinePaymentMethod('wayforpay'); }} />
          <span className="text-gray-800 dark:text-white">
            {fill(t.payFull || "Pay online (full amount: {total} UAH)", { total })}
          </span>
        </label>
        <label className="flex items-center space-x-2">
          <input type="radio" name="payment" value="half" checked={paymentType === 'half'} onChange={() => { setPaymentType('half'); setOnlinePaymentMethod('wayforpay'); }} />
          <span className="text-gray-800 dark:text-white">
            {fill(t.payHalf || "50% prepayment ({amount} UAH)", {
              amount: Math.round(total / 2),
            })}
          </span>
        </label>
        <label className="flex items-center space-x-2">
          <input type="radio" name="payment" value="crypto" checked={paymentType === 'crypto'} onChange={() => { setPaymentType('crypto'); setOnlinePaymentMethod(''); }} />
          <span className="text-gray-800 dark:text-white">💰 {checkoutTranslations.cryptoPayment || 'Pay with Cryptocurrency'} (BTC, ETH, USDT)</span>
        </label>
      </div>

      {/* ОНЛАЙН ОПЛАТА */}
      {(paymentType === 'full' || paymentType === 'half') && (
        <div className="bg-gray-50 dark:bg-zinc-800 p-4 rounded-lg border border-gray-200 dark:border-zinc-600 mt-4 flex items-center space-x-2">
          <span className="text-gray-500 dark:text-gray-300 text-sm">
            {t.onlineMethod || "Online payment method"}:
          </span>
          <span className="text-gray-800 dark:text-white font-semibold">WayForPay</span>
        </div>
      )}

      {/* КНОПКИ */}
      <div className="flex flex-wrap gap-4 pt-4">
        {paymentType === 'crypto' ? (
          <button
            type="button"
            onClick={handleCryptoPayment}
            disabled={isSubmittingPayment}
            className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-2 rounded-xl shadow flex items-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            💰 {isSubmittingPayment ? 'Обробка...' : (checkoutTranslations.cryptoButton || 'Order with Crypto Payment')}
          </button>
        ) : (
          <button
            type="button"
            onClick={handleWayforpayClick}
            disabled={isSubmittingPayment}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-xl shadow flex items-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            <FiCreditCard />
            {isSubmittingPayment ? 'Обробка...' : (t.payButton || 'Pay')}
          </button>
        )}

        <button
          type="button"
          onClick={handleOrderWithoutPayment}
          disabled={isSubmittingPayment}
          className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-xl shadow flex items-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
        >
          📞 {isSubmittingPayment ? 'Обробка...' : (t.contactManager || "Contact a manager")}
        </button>
      </div>
    </div>

    {/* ПІДСУМОК ЗАМОВЛЕННЯ */}
    <div className="md:w-1/3 mt-10 md:mt-0 md:sticky md:top-6 bg-white dark:bg-zinc-800 p-4 rounded-xl border border-gray-200 dark:border-zinc-700">
      <OrderSummary />
    </div>
  </div>
</div>


  );
} 