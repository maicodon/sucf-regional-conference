/****************************************************
 * SUCF REGIONAL CONFERENCE 2026
 * FRONTEND FORM JAVASCRIPT
 ****************************************************/

const SCRIPT_URL =
  'https://script.google.com/macros/s/AKfycbxL3X-6XUmavX7zrMx6gsaeskLjcxTy97ySeGTfLim3bsdNoJJqtKI-TUJcC7Co_mdavA/exec';


const form =
  document.getElementById('registrationForm');

const submitBtn =
  document.getElementById('submitBtn');

const buttonText =
  document.getElementById('buttonText');

const formMessage =
  document.getElementById('formMessage');

const proofInput =
  document.getElementById('proof');



/**
 * Show message to user
 */
function showMessage(message, type) {

  formMessage.textContent = message;

  formMessage.className =
    'form-message ' + type;

}



/**
 * Convert uploaded file to Base64
 */
function fileToBase64(file) {

  return new Promise((resolve, reject) => {

    const reader = new FileReader();

    reader.onload = () => {

      const result = reader.result;

      // Remove:
      // data:image/png;base64,
      // data:application/pdf;base64,
      // etc.

      const base64 =
        result.split(',')[1];

      resolve(base64);

    };

    reader.onerror = () => {

      reject(
        new Error('Unable to read the receipt file.')
      );

    };

    reader.readAsDataURL(file);

  });

}



/**
 * Validate receipt
 */
function validateReceipt(file) {

  if (!file) {

    return 'Please upload your proof of payment.';

  }


  const allowedTypes = [
    'image/jpeg',
    'image/png',
    'application/pdf'
  ];


  if (!allowedTypes.includes(file.type)) {

    return 'Receipt must be JPG, PNG or PDF.';

  }


  const maxSize =
    5 * 1024 * 1024;


  if (file.size > maxSize) {

    return 'Receipt must not exceed 5 MB.';

  }


  return null;

}



/**
 * Handle form submission
 */
form.addEventListener(
  'submit',
  async function(event) {

    event.preventDefault();


    // -----------------------------------------
    // BROWSER VALIDATION
    // -----------------------------------------

    if (!form.checkValidity()) {

      form.reportValidity();

      return;

    }


    // -----------------------------------------
    // HONEYPOT
    // -----------------------------------------

    const website =
      document.getElementById('website').value;

    if (website.trim() !== '') {

      return;

    }


    // -----------------------------------------
    // GET RECEIPT
    // -----------------------------------------

    const receiptFile =
      proofInput.files[0];


    const receiptError =
      validateReceipt(receiptFile);


    if (receiptError) {

      showMessage(
        receiptError,
        'error'
      );

      return;

    }


    // -----------------------------------------
    // DISABLE SUBMIT BUTTON
    // -----------------------------------------

    submitBtn.disabled = true;

    buttonText.textContent =
      'Submitting...';

    showMessage(
      'Please wait while your registration is being submitted...',
      'loading'
    );


    try {

      // ---------------------------------------
      // CONVERT RECEIPT TO BASE64
      // ---------------------------------------

      const base64 =
        await fileToBase64(receiptFile);


      // ---------------------------------------
      // COLLECT FORM DATA
      // ---------------------------------------

      const formData =
        new FormData(form);


      // ---------------------------------------
      // CREATE JSON PAYLOAD
      // ---------------------------------------

      const payload = {

        website:
          formData.get('website'),

        fullname:
          formData.get('fullname'),

        gender:
          formData.get('gender'),

        email:
          formData.get('email'),

        phone:
          formData.get('phone'),

        school:
          formData.get('school'),

        area:
          formData.get('area'),

        payment_reference:
          formData.get('payment_reference'),

        confirmation:
          formData.get('confirmation') === 'on',

        proof_of_payment: {

          fileName:
            receiptFile.name,

          mimeType:
            receiptFile.type,

          size:
            receiptFile.size,

          base64:
            base64

        }

      };


      // ---------------------------------------
      // SEND TO GOOGLE APPS SCRIPT
      // ---------------------------------------

      await fetch(
        SCRIPT_URL,
        {
          method: 'POST',

          headers: {
            'Content-Type':
              'text/plain;charset=utf-8'
          },

          body: JSON.stringify(payload)
        }
      );


      // ---------------------------------------
      // SUCCESS
      // ---------------------------------------

      showMessage(
        'Registration submitted successfully! Your payment receipt has been received.',
        'success'
      );


      form.reset();


      // Optional:
      // Scroll user back to success message

      formMessage.scrollIntoView({
        behavior: 'smooth',
        block: 'center'
      });


    } catch (error) {

      console.error(error);


      showMessage(
        'Unable to submit your registration. Please check your internet connection and try again.',
        'error'
      );


    } finally {

      submitBtn.disabled = false;

      buttonText.textContent =
        'Register for the Conference';

    }

  }
);