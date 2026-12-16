type Props = {
  fullName: string;
  email: string;
  phone: string;
  specialRequest: string;
  needGST: boolean;
  gstin: string;
  businessName: string;
  billingAddress: string;
  onFullNameChange: (value: string) => void;
  onEmailChange: (value: string) => void;
  onPhoneChange: (value: string) => void;
  onSpecialRequestChange: (value: string) => void;
  onNeedGSTChange: (value: boolean) => void;
  onGstinChange: (value: string) => void;
  onBusinessNameChange: (value: string) => void;
  onBillingAddressChange: (value: string) => void;
};

export default function BookingContactStep({
  fullName,
  email,
  phone,
  specialRequest,
  needGST,
  gstin,
  businessName,
  billingAddress,
  onFullNameChange,
  onEmailChange,
  onPhoneChange,
  onSpecialRequestChange,
  onNeedGSTChange,
  onGstinChange,
  onBusinessNameChange,
  onBillingAddressChange,
}: Props) {
  return (
    <section className="next-step contact-step">
      <h3>Contact Details</h3>

      <div className="box form-box">
        <label>Full Name</label>
        <input value={fullName} onChange={(event) => onFullNameChange(event.target.value)} placeholder="Enter your full name" />
      </div>

      <div className="box form-box">
        <label>Email Address</label>
        <input type="email" value={email} onChange={(event) => onEmailChange(event.target.value)} placeholder="Enter your email" />
      </div>

      <div className="box form-box">
        <label>Phone Number</label>
        <input type="tel" value={phone} onChange={(event) => onPhoneChange(event.target.value)} placeholder="Enter your mobile number" />
      </div>

      <p className="sec">Special Requests (Optional)</p>
      <div className="box form-box">
        <textarea rows={3} value={specialRequest} onChange={(event) => onSpecialRequestChange(event.target.value)} placeholder="Any special requests?" />
      </div>

      <label className="gsw">
        <input type="checkbox" checked={needGST} onChange={(event) => onNeedGSTChange(event.target.checked)} />
        <span>
          <b>I need a GST invoice</b>
          <small>Add your business details to get a GST-compliant bill</small>
        </span>
      </label>

      {needGST && (
        <div className="gbox">
          <div className="box form-box">
            <label>GSTIN (15 characters)</label>
            <input
              maxLength={15}
              value={gstin}
              placeholder="22AAAAA0000A1Z5"
              onChange={(event) => onGstinChange(event.target.value.toUpperCase().trim())}
            />
          </div>

          <div className="box form-box">
            <label>Registered Business Name</label>
            <input value={businessName} onChange={(event) => onBusinessNameChange(event.target.value)} />
          </div>

          <div className="box form-box">
            <label>Billing Address</label>
            <textarea rows={2} value={billingAddress} onChange={(event) => onBillingAddressChange(event.target.value)} />
          </div>
        </div>
      )}
    </section>
  );
}
