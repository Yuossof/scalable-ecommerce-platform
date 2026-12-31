import AccountNav from "@/features/account/components/account-nav";

export default function AccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="container-page py-8 lg:py-10">
      <div className="mx-auto max-w-5xl">
        <p className="eyebrow text-muted-foreground">Your account</p>
        <div className="mt-4">
          <AccountNav />
        </div>
        <div className="mt-8">{children}</div>
      </div>
    </div>
  );
}
