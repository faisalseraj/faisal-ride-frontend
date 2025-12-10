import dynamic from "next/dynamic";

const DynamicContactSupportPage = dynamic(
  () => import("@/app/_components/ContactSupport/ContactSupportPage"),
  { ssr: true }
);

const ContactSupport = () => {
  return <DynamicContactSupportPage />;
};

export default ContactSupport;
