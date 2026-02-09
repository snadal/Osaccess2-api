/**
 * Template HTML para emails de passcodes
 * Este archivo contiene el HTML completo que se usará para envolver el contenido renderizado
 * Las variables {{variable}} se reemplazarán con los valores del content
 * El placeholder {{CONTENT_PLACEHOLDER}} será reemplazado con el contenido del template de BD
 */
export const passcodesEmailTemplate = `
<html>
  <head>
    <style>
      body {
        font-family: Arial, Helvetica, sans-serif;
        background-color: #f0f1f5;
        margin: 0;
        padding: 0;
      }
      .email-container {
        max-width: 600px;
        margin: 0 auto;
        background-color: #ffffff;
      }
      .header {
        background-color: #000000;
        color: #ffffff;
        padding: 12px 20px;
        display: flex;
        justify-content: space-between;
        align-items: center;
      }
      .header-left {
        font-weight: bold;
        font-size: 16px;
      }
      .header-right {
        font-size: 13px;
      }
      .hero-section {
        position: relative;
        width: 100%;
        height: 400px;
        overflow: hidden;
      }
      .hero-image {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }
      .hero-text {
        position: absolute;
        top: 50%;
        left: 20px;
        transform: translateY(-50%);
        color: #ffffff;
        font-size: 32px;
        font-weight: 300;
        line-height: 1.3;
      }
      .content {
        padding: 30px 20px;
      }
      .title {
        text-align: center;
        font-size: 28px;
        font-weight: 400;
        margin-bottom: 20px;
      }
      .code-section {
        text-align: center;
        margin-bottom: 30px;
      }
      .code-text {
        font-size: 16px;
        margin-bottom: 10px;
      }
      .code-value {
        font-size: 21px;
        font-weight: bold;
        font-style: italic;
      }
      .section-title {
        font-size: 16px;
        font-weight: 700;
        margin-bottom: 15px;
        color: #c41e3a;
      }
      .detail-row {
        display: flex;
        align-items: flex-start;
        padding: 15px 0;
        border-bottom: 1px solid #bfc3c8;
      }
      .detail-icon {
        width: 35px;
        height: 35px;
        margin-right: 16px;
        flex-shrink: 0;
      }
      .detail-text {
        font-size: 13px;
        flex: 1;
      }
      .btn-wrap {
        text-align: center;
        margin: 30px 0;
      }
      .btn {
        display: inline-block;
        padding: 12px 24px;
        background-color: #d2ddf4;
        border: 2px solid #000000;
        border-radius: 25px;
        color: #000000;
        text-decoration: none;
        font-size: 15px;
      }
      .alternative-code {
        text-align: center;
        margin: 30px 0;
        font-size: 14px;
      }
      .alternative-code p {
        margin-bottom: 5px;
      }
      .contact-section {
        text-align: center;
        margin: 30px 0;
      }
      .contact-text {
        font-size: 14px;
        margin-bottom: 15px;
      }
      .footer {
        background-color: #000000;
        color: #ffffff;
        padding: 30px 20px;
        text-align: center;
      }
      .footer-links {
        margin-bottom: 20px;
        font-size: 12px;
      }
      .footer-links a {
        color: #ffffff;
        text-decoration: underline;
      }
      .footer-info {
        font-size: 14px;
      }
      .footer-info p {
        margin: 5px 0;
      }
      .footer-copyright {
        font-size: 12px;
        margin-top: 15px;
      }

      /* Fallback para clientes de email que no soportan flexbox */
      @media only screen and (max-width: 600px) {
        .email-container {
          width: 100% !important;
        }
        .hero-section {
          height: 300px !important;
        }
        .hero-text {
          font-size: 24px !important;
        }
      }
    </style>
  </head>

  <body>
    <div class="email-container">
      <!-- Header -->
      <div class="header">
        <div class="header-left"><img 
          class="hero-image"
          src="https://osaccess-2-s3-email-template-resources.s3.us-east-1.amazonaws.com/omnitec-logo.png" 
          alt="Hotel"
        /></div>
        <div class="header-right"><<hotelName>></div>
      </div>

      <!-- Hero Section -->
      <div class="hero-section">
        <img 
          class="hero-image"
          src="https://osaccess-2-s3-email-template-resources.s3.us-east-1.amazonaws.com/hero-banner.jpg" 
          alt="Hotel"
        />
        <div class="hero-text">
          Bienvenido a<br />
          <<hotelName>>
        </div>
      </div>

      <!-- Main Content -->
      <div class="content">
        <!-- Confirmation -->
        <h1 class="title">Tu reserva ha sido confirmada.</h1>

        <!-- Access Code -->
        <div class="code-section">
          <p class="code-text">Para poder acceder utilice este código</p>
          <p class="code-text">
            Código: <span class="code-value"><<passwordApp>></span>
          </p>
        </div>

        <!-- Content from Database Template -->

        <!-- Reservation Details -->
        <div>
          <h2 class="section-title">Detalles de la reserva:</h2>

          <!-- Check-in / Check-out -->
          <div class="detail-row">
            <div class="detail-icon">
              <img src="https://osaccess-2-s3-email-template-resources.s3.us-east-1.amazonaws.com/calendar-icon.png" alt="Calendar" width="35" height="35" />
            </div>
            <div class="detail-text">
              <strong>Fecha de entrada y salida:</strong> <<reservationFrom>> - <<reservationTo>>
            </div>
          </div>

          <!-- Room Number -->
          <div class="detail-row">
            <div class="detail-icon">
              <img src="https://osaccess-2-s3-email-template-resources.s3.us-east-1.amazonaws.com/bed-icon.png" alt="Room" width="35" height="35" />
            </div>
            <div class="detail-text">
              <strong>Número de habitación:</strong> <<roomNumber>>
            </div>
          </div>

          <!-- Hotel Address -->
          <div class="detail-row">
            <div class="detail-icon">
              <img src="https://osaccess-2-s3-email-template-resources.s3.us-east-1.amazonaws.com/location-icon.png" alt="Location" width="35" height="35" />
            </div>
            <div class="detail-text">
              <strong>Dirección del hotel:</strong> <<locator>>
            </div>
          </div>
        </div>

        <!-- Add to Calendar Button -->
        <div class="btn-wrap">
          <a href="#" class="btn" target="_blank" rel="noopener">Añadir al calendario →</a>
        </div>

        <!-- Alternative Code -->
        <div class="alternative-code">
          <p>En caso de que el código de acceso no funcione utiliza este otro código</p>
          <p>
            Código: <span class="code-value"><<passwordApp>></span>
          </p>
        </div>

        <!-- Contact -->
        <div class="contact-section">
          <p class="contact-text">
            Si tienes cualquier problema con tu reserva. Ponte en contacto con nosotros.
          </p>
          <a href="#" class="btn" target="_blank" rel="noopener">Contacto →</a>
        </div>
      </div>

      <!-- Footer -->
      <div class="footer">
        <div class="footer-links">
          <a href="#" target="_blank" rel="noopener">Manage Preferences</a> | 
          <a href="#" target="_blank" rel="noopener">Unsubscribe</a>
        </div>
        <div class="footer-info">
          <p><strong><<hotelName>></strong></p>
          <p style="text-decoration: underline;">Datos del hotel</p>
          <p class="footer-copyright">© <<hotelName>></p>
        </div>
      </div>
    </div>
  </body>
</html>
`;
