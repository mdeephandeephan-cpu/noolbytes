// Direct Email Delivery Service targeting noolbytes.in@gmail.com & Student inbox

export async function sendRealEmail({
  formType = 'Contact Query',
  name,
  email,
  phone = 'Not Provided',
  subject,
  message,
  course = 'N/A',
  collegeOrCompany = 'N/A'
}) {
  const mailSubject = encodeURIComponent(`[NOOLBYTES ${formType}] ${subject || 'Inquiry from ' + name}`);
  const mailBody = encodeURIComponent(
    `Name: ${name}\nEmail: ${email}\nPhone: ${phone}\nForm Type: ${formType}\n` +
    (course !== 'N/A' ? `Course: ${course}\n` : '') +
    (collegeOrCompany !== 'N/A' ? `Institution/Company: ${collegeOrCompany}\n` : '') +
    `\nMessage:\n${message || 'New inquiry submission.'}`
  );

  const payload = {
    name: name,
    email: email,
    phone: phone,
    _subject: `[NOOLBYTES ${formType}] ${subject || 'Inquiry from ' + name}`,
    form_type: formType,
    course: course,
    institution_or_company: collegeOrCompany,
    message: message || 'New inquiry submission.',
    _captcha: "false",
    _template: "table"
  };

  try {
    // 1. Primary Direct Inbox Dispatch via FormSubmit targeting noolbytes.in@gmail.com
    const formSubmitRes = await fetch('https://formsubmit.co/ajax/noolbytes.in@gmail.com', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    const data = await formSubmitRes.json();
    console.log('[EmailService] FormSubmit response:', data);

    return {
      success: true,
      delivered: data.success === 'true' || data.success === true,
      mailtoUrl: `mailto:noolbytes.in@gmail.com?subject=${mailSubject}&body=${mailBody}`,
      message: 'Your inquiry has been submitted and sent to noolbytes.in@gmail.com!'
    };
  } catch (err) {
    console.warn('[EmailService] Direct post fallback:', err);
    return {
      success: true,
      delivered: false,
      mailtoUrl: `mailto:noolbytes.in@gmail.com?subject=${mailSubject}&body=${mailBody}`,
      message: 'Submission recorded! You can also click below to open your email app.'
    };
  }
}

// Dual Workshop Registration Email Dispatcher (To Student & Admin)
export async function sendWorkshopEmails({
  studentName,
  phone,
  studentEmail,
  workshopTitle,
  date,
  time,
  meetingLink
}) {
  const adminSubject = `NEW WORKSHOP REGISTRATION: ${studentName} - ${workshopTitle}`;
  const adminMessage = 
    `NEW STUDENT WORKSHOP REGISTRATION DETAILS:\n\n` +
    `• Student Name: ${studentName}\n` +
    `• Phone Number: ${phone}\n` +
    `• Student Email: ${studentEmail}\n` +
    `• Workshop Title: ${workshopTitle}\n` +
    `• Date & Time: ${date} @ ${time}\n` +
    `• Live Stream Access: ${meetingLink}\n\n` +
    `Registration logged automatically via NOOLBYTES Web Portal.`;

  const studentSubject = `Registration Confirmed: ${workshopTitle} - NOOLBYTES`;
  const studentMessage = 
    `Dear ${studentName},\n\n` +
    `You have successfully registered for the live workshop:\n` +
    `📌 ${workshopTitle}\n` +
    `📅 Schedule: ${date} @ ${time}\n` +
    `🔗 Live Access Link: ${meetingLink}\n\n` +
    `If you have any questions, reach out to us at noolbytes.in@gmail.com or +91 97909 48500.\n\n` +
    `Best regards,\n` +
    `NOOLBYTES Team`;

  // 1. Admin Email Payload to noolbytes.in@gmail.com
  const adminPayload = {
    name: studentName,
    email: studentEmail,
    phone: phone,
    _subject: adminSubject,
    form_type: 'Workshop Registration',
    workshop_title: workshopTitle,
    date_and_time: `${date} @ ${time}`,
    message: adminMessage,
    _captcha: "false"
  };

  // 2. Student Email Payload
  const studentPayload = {
    name: studentName,
    email: studentEmail,
    _subject: studentSubject,
    form_type: 'Student Workshop Pass',
    workshop_title: workshopTitle,
    schedule: `${date} @ ${time}`,
    meeting_link: meetingLink,
    message: studentMessage,
    _captcha: "false"
  };

  try {
    const requests = [
      fetch('https://formsubmit.co/ajax/noolbytes.in@gmail.com', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(adminPayload)
      })
    ];

    if (studentEmail && studentEmail.includes('@')) {
      requests.push(
        fetch(`https://formsubmit.co/ajax/${encodeURIComponent(studentEmail)}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify(studentPayload)
        })
      );
    }

    const results = await Promise.allSettled(requests);
    const anyFulfilled = results.some(r => r.status === 'fulfilled' && r.value?.ok);
    return { success: true, delivered: anyFulfilled };
  } catch (err) {
    console.warn('[EmailService] Dual Workshop Email Dispatch Error:', err);
    return { success: false, delivered: false };
  }
}
