"use client";

import Link from "next/link";
import { useLang } from "@/lib/language-context";

export default function AdminLiveClassPage() {
  const { lang } = useLang();
  const L = (b: string, e: string) => (lang === "bn" ? b : e);

  const benefits = [
    {
      icon: "🎓",
      title: L("পেইড ব্যাচ চালু করুন", "Start Paid Batches"),
      desc: L("লাইভ ক্লাস থাকলে শিক্ষার্থীরা পেইড ব্যাচে ভর্তি হতে বেশি আগ্রহী হবে।", "Students will be more interested to join paid batches with live classes."),
    },
    {
      icon: "👥",
      title: L("একসাথে ১০০ শিক্ষার্থী", "100 Students Together"),
      desc: L("এক ক্লাসেই ১০০ জন শিক্ষার্থীকে পড়াতে পারবেন।", "Teach 100 students in a single class."),
    },
    {
      icon: "⏱",
      title: L("৪০ মিনিটের ঝামেলা নেই", "No 40-Minute Limit"),
      desc: L("ফ্রিতে ক্লাস মাঝপথে কেটে যায়। প্রিমিয়ামে পুরো ক্লাস নিশ্চিন্তে শেষ করুন।", "Free classes cut off midway. With premium, finish your full class without worry."),
    },
    {
      icon: "🎬",
      title: L("ক্লাস রেকর্ডিং", "Class Recording"),
      desc: L("প্রতিটি ক্লাস রেকর্ড করে পরে শিক্ষার্থীদের আবার দেখতে দিন।", "Record every class and let students watch again later."),
    },
    {
      icon: "✍️",
      title: L("হোয়াইটবোর্ড ও স্ক্রিন শেয়ার", "Whiteboard & Screen Share"),
      desc: L("বোর্ডে লিখে, স্লাইড দেখিয়ে সহজে বুঝিয়ে পড়ান।", "Teach easily by writing on the board and showing slides."),
    },
    {
      icon: "🏆",
      title: L("প্রফেশনাল ভাবমূর্তি", "Professional Image"),
      desc: L("লাইভ ক্লাস থাকলে আপনার প্রতিষ্ঠানকে আরও বড় ও বিশ্বস্ত মনে হবে।", "Live classes make your institute look bigger and more trusted."),
    },
  ];

  return (
    <div style={{ minHeight: "100vh", margin: "-24px", padding: "32px 16px 40px", background: "#0B1220" }}>
      <div style={{ width: "100%", maxWidth: 900, margin: "0 auto" }}>
        <Link
          href="/admin/dashboard"
          style={{
            display: "inline-block",
            marginBottom: 20,
            background: "rgba(45,212,191,.12)",
            border: "1px solid rgba(45,212,191,.4)",
            color: "#2dd4bf",
            padding: "10px 18px",
            borderRadius: 12,
            fontSize: 14,
            fontWeight: 800,
            textDecoration: "none",
          }}
        >
          ← {L("ড্যাশবোর্ডে ফিরুন", "Back to Dashboard")}
        </Link>

        <div
          style={{
            textAlign: "center",
            background: "linear-gradient(135deg, #10263A 0%, #0d5c5c 100%)",
            border: "1px solid rgba(125,211,192,.3)",
            borderRadius: 24,
            padding: "44px 24px",
          }}
        >
          <div style={{ fontSize: 64, lineHeight: 1 }}>🎥</div>

          <span
            style={{
              display: "inline-block",
              marginTop: 20,
              background: "#fbbf24",
              color: "#0B1220",
              borderRadius: 999,
              padding: "6px 16px",
              fontSize: 12,
              fontWeight: 900,
              letterSpacing: 1,
            }}
          >
            ⭐ {L("প্রিমিয়াম ফিচার", "PREMIUM FEATURE")}
          </span>

          <h1 style={{ margin: "16px 0 0", fontSize: 34, fontWeight: 900, color: "#fff" }}>
            {L("লাইভ ক্লাস চালু করুন", "Start Live Classes")}
          </h1>

          <p style={{ margin: "14px auto 0", maxWidth: 620, fontSize: 16, lineHeight: 1.8, color: "#cbd5e1" }}>
            {L(
              "শুধু পরীক্ষা নয়, এখন সরাসরি ক্লাসও নিন আপনার নিজের ওয়েবসাইট থেকে। শিক্ষার্থী বাড়বে, পেইড ব্যাচ বাড়বে, আয়ও বাড়বে।",
              "Not just exams, now take live classes directly from your own website. More students, more paid batches, more income."
            )}
          </p>

          <p style={{ margin: "16px auto 0", maxWidth: 620, fontSize: 14, lineHeight: 1.7, color: "#fbbf24", fontWeight: 700 }}>
            {L(
              "দুঃখিত, এই ফিচারটি ফ্রিতে দেওয়া সম্ভব নয় 🙂 কারণ লাইভ ক্লাসের জন্য প্রিমিয়াম সার্ভিস কিনতে হয়।",
              "Sorry, this feature cannot be given for free 🙂 because live class needs a premium service."
            )}
          </p>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))",
            gap: 16,
            marginTop: 20,
          }}
        >
          {benefits.map((b) => (
            <div
              key={b.title}
              style={{
                background: "#10263A",
                border: "1px solid rgba(125,211,192,.2)",
                borderRadius: 18,
                padding: 22,
              }}
            >
              <div style={{ fontSize: 32 }}>{b.icon}</div>
              <div style={{ marginTop: 10, fontSize: 16, fontWeight: 800, color: "#fff" }}>{b.title}</div>
              <div style={{ marginTop: 6, fontSize: 14, lineHeight: 1.65, color: "#94a3b8" }}>{b.desc}</div>
            </div>
          ))}
        </div>

        <div
          style={{
            marginTop: 20,
            background: "#10263A",
            border: "1px solid rgba(251,191,36,.45)",
            borderRadius: 20,
            padding: "24px 20px",
          }}
        >
          <h2 style={{ margin: 0, fontSize: 20, fontWeight: 900, color: "#fff", textAlign: "center" }}>
            💰 {L("দাম কত? বিস্তারিত বুঝুন", "How Much? Understand in Detail")}
          </h2>
          <p style={{ margin: "8px auto 0", maxWidth: 620, fontSize: 14, lineHeight: 1.7, color: "#94a3b8", textAlign: "center" }}>
            {L(
              "Zoom Pro ২ ভাবে কেনা যায়। যেটা আপনার সুবিধা, সেটাই নিতে পারবেন। শুধু শিক্ষকের ১টি অ্যাকাউন্ট কিনলেই হবে, শিক্ষার্থীরা ফ্রিতে জয়েন করবে।",
              "Zoom Pro can be bought in 2 ways. Choose whichever suits you. Only 1 teacher account is needed, students join free."
            )}
          </p>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
              gap: 16,
              marginTop: 20,
            }}
          >
            <div style={{ background: "#0B1220", border: "1px solid #334155", borderRadius: 16, padding: 20 }}>
              <div style={{ fontSize: 13, fontWeight: 800, letterSpacing: 1, color: "#94a3b8", textTransform: "uppercase" }}>
                {L("১. মাসিক প্যাকেজ", "1. Monthly Package")}
              </div>
              <div style={{ marginTop: 10, fontSize: 28, fontWeight: 900, color: "#fff" }}>
                $16.99<span style={{ fontSize: 14, color: "#94a3b8" }}>/{L("মাস", "month")}</span>
              </div>
              <div style={{ marginTop: 4, fontSize: 14, fontWeight: 700, color: "#2dd4bf" }}>
                {L("প্রায় ৳২,১২৪ প্রতি মাসে", "About ৳2,124 per month")}
              </div>
              <ul style={{ margin: "14px 0 0", paddingLeft: 18, fontSize: 14, lineHeight: 1.9, color: "#cbd5e1" }}>
                <li>{L("প্রতি মাসে টাকা দিতে হবে", "Pay every month")}</li>
                <li>{L("১ মাস ব্যবহার করে বন্ধ করা যাবে", "Use for 1 month, then stop anytime")}</li>
                <li>{L("প্রথমে টেস্ট করার জন্য ভালো", "Good for testing first")}</li>
              </ul>
            </div>

            <div style={{ position: "relative", background: "#0B1220", border: "2px solid #2dd4bf", borderRadius: 16, padding: 20 }}>
              <span
                style={{
                  position: "absolute",
                  top: -12,
                  right: 16,
                  background: "#2dd4bf",
                  color: "#0B1220",
                  borderRadius: 999,
                  padding: "4px 12px",
                  fontSize: 11,
                  fontWeight: 900,
                }}
              >
                {L("সাশ্রয়ী ⭐", "BEST VALUE ⭐")}
              </span>
              <div style={{ fontSize: 13, fontWeight: 800, letterSpacing: 1, color: "#94a3b8", textTransform: "uppercase" }}>
                {L("২. বার্ষিক প্যাকেজ", "2. Yearly Package")}
              </div>
              <div style={{ marginTop: 10, fontSize: 28, fontWeight: 900, color: "#fff" }}>
                $169.92<span style={{ fontSize: 14, color: "#94a3b8" }}>/{L("বছর", "year")}</span>
              </div>
              <div style={{ marginTop: 4, fontSize: 14, fontWeight: 700, color: "#2dd4bf" }}>
                {L("প্রায় ৳২১,২৪০ পুরো বছরে", "About ৳21,240 for the full year")}
              </div>
              <ul style={{ margin: "14px 0 0", paddingLeft: 18, fontSize: 14, lineHeight: 1.9, color: "#cbd5e1" }}>
                <li>{L("একবারে ১২ মাসের টাকা দিতে হবে", "Pay 12 months at once")}</li>
                <li>{L("হিসাব করলে মাসে মাত্র $14.16 পড়ে", "That is only $14.16 per month")}</li>
                <li>{L("মাসিকের চেয়ে বছরে প্রায় ৳৪,২৫০ সাশ্রয়", "Save about ৳4,250 per year vs monthly")}</li>
              </ul>
            </div>
          </div>

          <div
            style={{
              marginTop: 16,
              background: "rgba(251,191,36,.1)",
              border: "1px solid rgba(251,191,36,.4)",
              borderRadius: 14,
              padding: "14px 16px",
              fontSize: 14,
              lineHeight: 1.8,
              color: "#fde68a",
              textAlign: "center",
            }}
          >
            {L(
              "সহজ হিসাব: মাসিক নিলে প্রতি মাসে $16.99। বার্ষিক নিলে একবারে $169.92, কিন্তু মাসে হিসাব করলে মাত্র $14.16 করে পড়ে। তাই বার্ষিকটাই সস্তা।",
              "Simple calculation: Monthly is $16.99 every month. Yearly is $169.92 at once, but only $14.16 per month. So yearly is cheaper."
            )}
          </div>

          <p style={{ margin: "18px 0 0", fontSize: 14, lineHeight: 1.7, color: "#cbd5e1", textAlign: "center" }}>
            {L(
              "আগ্রহী হলে ডেভেলপারের সাথে যোগাযোগ করুন। প্রিমিয়াম কেনার পর লাইভ ক্লাস আপনার ওয়েবসাইটে চালু করে দেওয়া হবে। 🚀",
              "If you are interested, contact the developer. After buying premium, live class will be activated on your website. 🚀"
            )}
          </p>
        </div>
      </div>
    </div>
  );
}