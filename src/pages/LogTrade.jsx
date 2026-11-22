import TradeForm from "../components/TradeForm.jsx";

export default function LogTrade() {
  return (
    <>
      <h1 className="text-4xl font-extrabold">Log a trade</h1>
      <p className="mb-6 text-ink/60">Fill it in after you close on your broker. Win/loss and R are worked out for you.</p>
      <TradeForm mode="create" />
    </>
  );
}