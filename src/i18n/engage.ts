import type { Lang } from '../data/menu';
import { useI18n } from './I18n';

/** Copy for the dining session. English is the reference; a missing line falls back to it. */
const en = {
  claim: 'Claim on WhatsApp', claim_note: 'Opens WhatsApp with a message ready. Press send, then come back. Your tray stays here.',
  off_from: '{amount} off when your bill reaches {min}', off: '{amount} off your bill', later: 'No thanks, just order',
  waiting: 'Waiting for your WhatsApp message', waiting_sub: 'Press send in WhatsApp. You can keep ordering: the reward joins your bill when it arrives.', reopen: 'Open WhatsApp again',
  unlocked: 'Welcome reward unlocked', unlocked_sub: '{amount} comes off by itself.', more: 'Add {amount} more to use your {label}',
  back: 'Good to see you again', back_sub: 'Your order updates will come on WhatsApp.', connected: 'WhatsApp connected', connected_sub: 'Your order updates will come there.',
  ig_btn: 'See our Instagram', ig_skip: 'Continue to my order', ig_note: 'Totally optional. Your reward is already yours.',
  tray: 'This tray', already: 'Already ordered', to_pay: 'Estimated bill', pay_end: 'Pay once, when you are done.', pay_counter: 'Pay at the counter.',
  who: 'Who is it for?', name_opt: 'Your name (optional)', mobile: 'Mobile number', mobile_why: 'So the counter can reach you about this order.', as: 'Ordering as',
  place: 'Send to the kitchen', add_round: 'Add to my bill', sending: 'Sending…', edit: 'Edit',
  s_placed: 'Sent to the counter', s_placed_sub: 'They will confirm it in a moment.', s_cooking: 'Being made fresh', s_cooking_sub: 'Sit back. We will tell you when it is ready.',
  s_ready: 'Your food is ready', s_ready_sub: 'It is on its way to you, or waiting at the counter.', s_served: 'Enjoy!', s_served_sub: 'Want something more? It goes on the same bill.', s_closed: 'Thank you for coming', s_closed_sub: 'Your bill is paid. Here is your receipt.',
  add_more: 'Add more', help: 'Call staff', help_on: 'Staff are on the way', bill: 'Ask for the bill', bill_on: 'Bill requested',
  running: 'Your bill so far', receipt: 'Your receipt', rewards: 'Your rewards', round: 'Order', removed: 'Cancelled', subtotal: 'Food', extra: 'Extra charge', total: 'To pay', paid: 'Paid', paid_by: 'Paid by {method}', print: 'Save receipt',
  loyalty: '{n} of {of} visits to your next {amount} reward', loyalty_ready: 'Your loyalty reward is ready: {amount} off', use: 'Use it now', keep: 'Save it for another day by leaving it here.',
  fb_title: 'How is everything?', fb_sub: 'Only the cafe sees this. Takes 20 seconds.', fb_reward: 'Share honest feedback and get {amount} off this bill, whatever you say.', fb_open: 'Share feedback', fb_done: 'Thank you. The team can see your feedback now.', fb_done_reward: 'Your thank-you reward is on the bill.',
  fb_dish: 'How was the {name}?', fb_service: 'How was the service?', fb_overall: 'And overall?', fb_note: 'Anything we should know? (optional)', fb_send: 'Send to the cafe', fb_pick: 'Tap a face for “overall” first.', fb_wait: 'You can share feedback once your food arrives.',
  r1: 'Bad', r2: 'Not great', r3: 'Okay', r4: 'Good', r5: 'Loved it',
  gr: 'Write a Google review', gr_sub: 'Optional, for everyone, and nothing to do with rewards. Good or bad, honest reviews help.',
  gone: 'We could not find this visit.', my_table: 'My order', retry: 'Refresh',
};
export type EKey = keyof typeof en;
const hinglish: Partial<Record<EKey, string>> = {
  claim: 'WhatsApp pe claim karo', claim_note: 'WhatsApp khulega, message ready hoga. Send dabao aur wapas aao. Tray yahin rahegi.', off_from: 'Bill {min} hone par {amount} off', off: 'Bill pe {amount} off', later: 'Nahi, bas order karna hai',
  waiting: 'Aapke WhatsApp message ka wait hai', waiting_sub: 'WhatsApp mein send dabao. Order karte raho, reward aate hi bill mein lag jaayega.', reopen: 'WhatsApp phir se kholo', unlocked: 'Welcome reward mil gaya', unlocked_sub: '{amount} apne aap kam ho jaayega.', more: '{label} ke liye {amount} aur add karo',
  back: 'Phir se milke achha laga', back_sub: 'Order updates WhatsApp pe aayenge.', connected: 'WhatsApp connected', connected_sub: 'Order updates wahin aayenge.', ig_btn: 'Hamara Instagram dekho', ig_skip: 'Order pe aage badho', ig_note: 'Bilkul optional. Reward aapka ho chuka hai.',
  tray: 'Yeh tray', already: 'Pehle se order kiya', to_pay: 'Andaazan bill', pay_end: 'Ek hi baar pay karo, jab ho jaaye.', pay_counter: 'Counter pe pay karo.', who: 'Order kiske naam pe?', name_opt: 'Aapka naam (optional)', mobile: 'Mobile number', mobile_why: 'Taaki counter is order ke liye contact kar sake.', as: 'Order',
  place: 'Kitchen ko bhejo', add_round: 'Mere bill mein jodo', sending: 'Bhej rahe hain…', edit: 'Badlo', s_placed: 'Counter tak pahunch gaya', s_placed_sub: 'Abhi confirm ho jaayega.', s_cooking: 'Fresh ban raha hai', s_cooking_sub: 'Aaram se baitho. Ready hote hi batayenge.', s_ready: 'Aapka khaana ready hai', s_ready_sub: 'Aap tak aa raha hai, ya counter pe hai.', s_served: 'Enjoy karo!', s_served_sub: 'Kuch aur chahiye? Isi bill mein jud jaayega.', s_closed: 'Aane ke liye thank you', s_closed_sub: 'Bill paid hai. Yeh rahi receipt.',
  add_more: 'Aur mangao', help: 'Staff ko bulao', help_on: 'Staff aa raha hai', bill: 'Bill mangao', bill_on: 'Bill maanga hai', running: 'Ab tak ka bill', receipt: 'Aapki receipt', rewards: 'Aapke rewards', total: 'Pay karna hai',
  loyalty: '{amount} reward ke liye {of} mein se {n} visits', loyalty_ready: 'Loyalty reward ready: {amount} off', use: 'Abhi use karo', keep: 'Kisi aur din ke liye rakhna ho toh yahin chhod do.',
  fb_title: 'Sab kaisa hai?', fb_sub: 'Sirf cafe dekhega. 20 second lagenge.', fb_reward: 'Honest feedback do aur is bill pe {amount} off lo, chahe jo bhi likho.', fb_open: 'Feedback do', fb_done: 'Thank you. Team ko feedback mil gaya.', fb_done_reward: 'Thank-you reward bill mein lag gaya.', fb_dish: '{name} kaisa tha?', fb_service: 'Service kaisi thi?', fb_overall: 'Aur overall?', fb_note: 'Kuch aur batana hai? (optional)', fb_send: 'Cafe ko bhejo', fb_pick: 'Pehle “overall” ke liye ek face chuno.', fb_wait: 'Khaana aane ke baad feedback de sakte ho.',
  r1: 'Kharab', r2: 'Theek nahi', r3: 'Okay', r4: 'Achha', r5: 'Bahut pasand', gr: 'Google review likho', gr_sub: 'Optional, sabke liye, aur reward se koi lena dena nahi. Achha ho ya bura, honest review kaam aata hai.', gone: 'Yeh visit nahi mili.', my_table: 'Mera order',
};
const hi: Partial<Record<EKey, string>> = {
  claim: 'WhatsApp पर पाएँ', claim_note: 'WhatsApp खुलेगा, संदेश तैयार होगा। भेजें और वापस आएँ। आपकी ट्रे यहीं रहेगी।', off_from: 'बिल {min} होने पर {amount} की छूट', off: 'बिल पर {amount} की छूट', later: 'नहीं, बस ऑर्डर करना है',
  waiting: 'आपके WhatsApp संदेश का इंतज़ार है', waiting_sub: 'WhatsApp में भेजें दबाएँ। ऑर्डर करते रहें, छूट आते ही बिल में जुड़ जाएगी।', reopen: 'WhatsApp फिर खोलें', unlocked: 'वेलकम रिवॉर्ड मिल गया', unlocked_sub: '{amount} अपने आप कम हो जाएँगे।', more: '{label} के लिए {amount} और जोड़ें',
  back: 'फिर से मिलकर अच्छा लगा', back_sub: 'ऑर्डर की जानकारी WhatsApp पर आएगी।', connected: 'WhatsApp जुड़ गया', connected_sub: 'ऑर्डर की जानकारी वहीं आएगी।', ig_btn: 'हमारा Instagram देखें', ig_skip: 'ऑर्डर पर आगे बढ़ें', ig_note: 'बिल्कुल वैकल्पिक। आपका रिवॉर्ड आपका हो चुका है।',
  tray: 'यह ट्रे', already: 'पहले का ऑर्डर', to_pay: 'अनुमानित बिल', pay_end: 'आख़िर में एक बार भुगतान करें।', pay_counter: 'काउंटर पर भुगतान करें।', who: 'ऑर्डर किसके नाम से?', name_opt: 'आपका नाम (वैकल्पिक)', mobile: 'मोबाइल नंबर', mobile_why: 'ताकि काउंटर इस ऑर्डर के बारे में संपर्क कर सके।', as: 'ऑर्डर',
  place: 'किचन को भेजें', add_round: 'मेरे बिल में जोड़ें', sending: 'भेज रहे हैं…', edit: 'बदलें', s_placed: 'काउंटर तक पहुँच गया', s_placed_sub: 'अभी पुष्टि हो जाएगी।', s_cooking: 'ताज़ा बन रहा है', s_cooking_sub: 'आराम से बैठें। तैयार होते ही बताएँगे।', s_ready: 'आपका खाना तैयार है', s_ready_sub: 'आप तक आ रहा है, या काउंटर पर है।', s_served: 'आनंद लें!', s_served_sub: 'कुछ और चाहिए? इसी बिल में जुड़ जाएगा।', s_closed: 'आने के लिए धन्यवाद', s_closed_sub: 'बिल का भुगतान हो गया। यह रही रसीद।',
  add_more: 'और मँगाएँ', help: 'स्टाफ़ को बुलाएँ', help_on: 'स्टाफ़ आ रहा है', bill: 'बिल मँगाएँ', bill_on: 'बिल माँगा गया', running: 'अब तक का बिल', receipt: 'आपकी रसीद', rewards: 'आपके रिवॉर्ड', round: 'ऑर्डर', removed: 'रद्द', subtotal: 'खाना', extra: 'अतिरिक्त शुल्क', total: 'भुगतान करना है', paid: 'भुगतान हुआ', paid_by: '{method} से भुगतान', print: 'रसीद सेव करें',
  loyalty: '{amount} के रिवॉर्ड के लिए {of} में से {n} विज़िट', loyalty_ready: 'लॉयल्टी रिवॉर्ड तैयार: {amount} की छूट', use: 'अभी इस्तेमाल करें', keep: 'किसी और दिन के लिए रखना हो तो यहीं छोड़ दें।',
  fb_title: 'सब कैसा है?', fb_sub: 'सिर्फ़ कैफ़े देखेगा। 20 सेकंड लगेंगे।', fb_reward: 'ईमानदार राय दें और इस बिल पर {amount} की छूट पाएँ, चाहे जो भी कहें।', fb_open: 'राय दें', fb_done: 'धन्यवाद। टीम को आपकी राय मिल गई।', fb_done_reward: 'धन्यवाद रिवॉर्ड बिल में जुड़ गया।', fb_dish: '{name} कैसा था?', fb_service: 'सेवा कैसी थी?', fb_overall: 'और कुल मिलाकर?', fb_note: 'कुछ और बताना है? (वैकल्पिक)', fb_send: 'कैफ़े को भेजें', fb_pick: 'पहले “कुल मिलाकर” के लिए एक चेहरा चुनें।', fb_wait: 'खाना आने के बाद आप राय दे सकते हैं।',
  r1: 'ख़राब', r2: 'ठीक नहीं', r3: 'ठीक', r4: 'अच्छा', r5: 'बहुत पसंद', gr: 'Google रिव्यू लिखें', gr_sub: 'वैकल्पिक, सबके लिए, और रिवॉर्ड से इसका कोई संबंध नहीं। अच्छा हो या बुरा, सच्चा रिव्यू मदद करता है।', gone: 'यह विज़िट नहीं मिली।', my_table: 'मेरा ऑर्डर', retry: 'रिफ़्रेश',
};
const all: Record<Lang, Partial<Record<EKey, string>>> = { en, hinglish, hi };
export function useE() {
  const { lang } = useI18n();
  return (k: EKey, v: Record<string, string | number> = {}) => (all[lang][k] ?? en[k]).replace(/\{(\w+)\}/g, (m, x: string) => String(v[x] ?? m));
}
