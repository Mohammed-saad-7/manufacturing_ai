const Order = require('../models/Order');
const QualityLog = require('../models/QualityLog');

// Rule-based NLP — No API needed!
const extractIntent = (message) => {
  const msg = message.toLowerCase();

  // Intent detection
  let intent = 'unknown';

  if (
    msg.includes('need') || msg.includes('order') ||
    msg.includes('want') || msg.includes('require') ||
    msg.includes('place') || msg.includes('buy') ||
    msg.includes('units') || msg.includes('pieces') ||
    msg.includes('quantity')
  ) {
    intent = 'create_order';
  }

  if (
    msg.includes('mark') || msg.includes('update status') ||
    msg.includes('change status') || msg.includes('set status') ||
    msg.includes('accepted') || msg.includes('reviewed') ||
    msg.includes('in review') || msg.includes('received')
  ) {
    intent = 'update_status';
  }

  if (
    msg.includes('quality') || msg.includes('inspection') ||
    msg.includes('defect') || msg.includes('passed') ||
    msg.includes('failed') || msg.includes('check') ||
    msg.includes('log') || msg.includes('report')
  ) {
    intent = 'quality_log';
  }

  if (
    msg.includes('show') || msg.includes('list') ||
    msg.includes('display') || msg.includes('get') ||
    msg.includes('all orders') || msg.includes('fetch')
  ) {
    intent = 'query_orders';
  }

  // Extract order ID like #1, #42, ORD-001
  let orderId = '';
  const orderIdMatch = msg.match(/#(\d+)|ord-?(\d+)|order\s*#?(\d+)/i);
  if (orderIdMatch) {
    const num = orderIdMatch[1] || orderIdMatch[2] || orderIdMatch[3];
    orderId = `ORD-${String(num).padStart(3, '0')}`;
  }

  // Extract quantity

let quantity = 0;
const qtyMatch = message.match(/(\d+)\s*(?:units?|pieces?|pcs?|nos?|x\b)?/i);
if (qtyMatch) quantity = parseInt(qtyMatch[1]);

  // Extract part name
  // Extract part name
let partName = '';
const partPatterns = [
  /need\s+\d+\s+([a-z\s]+?)(?:\s*,|\s+by|\s+\d+mm|\s+delivered|$)/i,
  /order\s+\d+\s+([a-z\s]+?)(?:\s*,|\s+by|\s+delivered|$)/i,
  /want\s+\d+\s+([a-z\s]+?)(?:\s*,|\s+by|\s+delivered|$)/i,
  /require\s+\d+\s+([a-z\s]+?)(?:\s*,|\s+by|\s+delivered|$)/i,
];
for (const pattern of partPatterns) {
  const match = message.match(pattern);
  if (match) {
    partName = match[1].trim();
    break;
  }
}

  // Extract material
  let material = 'Not specified';
  const materials = [
    'titanium', 'steel', 'aluminum', 'aluminium', 'copper',
    'iron', 'brass', 'bronze', 'plastic', 'carbon fiber',
    'stainless steel', 'mild steel', 'alloy'
  ];
  for (const mat of materials) {
    if (msg.includes(mat)) {
      material = mat.charAt(0).toUpperCase() + mat.slice(1);
      break;
    }
  }

  // Extract specs like 80mm, 10cm etc
  let specs = 'Not specified';
  const specsMatch = message.match(/(\d+\s*(?:mm|cm|inch|inches|m|kg|lb|")[\w\s]*)/i);
  if (specsMatch) specs = specsMatch[1].trim();

  // Extract deadline
  let deadline = 'Not specified';
  const deadlinePatterns = [
    /by\s+([A-Za-z]+\s+\d+)/i,
    /before\s+([A-Za-z]+\s+\d+)/i,
    /deadline\s+([A-Za-z]+\s+\d+)/i,
    /deliver(?:ed|y)?\s+by\s+([A-Za-z]+\s+\d+)/i,
    /by\s+(\d+\/\d+\/\d+)/i,
    /by\s+(\d+-\d+-\d+)/i,
  ];
  for (const pattern of deadlinePatterns) {
    const match = message.match(pattern);
    if (match) {
      deadline = match[1].trim();
      break;
    }
  }

  // Extract new status
  let newStatus = '';
  if (msg.includes('accept')) newStatus = 'Accepted';
  else if (msg.includes('review')) newStatus = 'In Review';
  else if (msg.includes('receiv')) newStatus = 'Received';
  else if (msg.includes('reject')) newStatus = 'Rejected';

  // Extract quality note
  let qualityNote = '';
  const qualityPatterns = [
    /quality\s+(?:update|note|log|report)?\s*(?:on\s+order\s+#?\d+)?\s*[—-]?\s*(.+)/i,
    /inspection\s+(?:result|note|update)?\s*[—-]?\s*(.+)/i,
    /(?:passed|failed)\s+(.+)/i,
  ];
  for (const pattern of qualityPatterns) {
    const match = message.match(pattern);
    if (match) {
      qualityNote = match[1].trim();
      break;
    }
  }
  if (!qualityNote && intent === 'quality_log') {
    qualityNote = message;
  }

  // Query type
  let queryType = '';
  if (msg.includes('accept')) queryType = 'accepted';
  else if (msg.includes('review')) queryType = 'review';
  else if (msg.includes('receiv')) queryType = 'received';
  else queryType = 'all';

  return {
    intent,
    partName,
    material,
    quantity,
    specs,
    deadline,
    orderId,
    newStatus,
    qualityNote,
    queryType,
  };
};

const processChat = async (req, res) => {
  try {
    const { message } = req.body;
    if (!message || message.trim() === '') {
      return res.status(400).json({ error: 'Message is required' });
    }

    // Extract using rule-based NLP
    const extracted = extractIntent(message);
    console.log('Extracted:', extracted);

    let result = {};

    if (extracted.intent === 'create_order') {
      const order = await Order.create({
        partName: extracted.partName || 'Unknown Part',
        material: extracted.material || 'Not specified',
        quantity: extracted.quantity || 1,
        specs: extracted.specs || 'Not specified',
        deadline: extracted.deadline || 'Not specified',
        status: 'Received',
        rawMessage: message,
      });

      result = {
        type: 'order_created',
        message: `✅ Order created successfully!`,
        order: {
          orderId: order.orderId,
          partName: order.partName,
          material: order.material,
          quantity: order.quantity,
          specs: order.specs,
          deadline: order.deadline,
          status: order.status,
        }
      };

      req.io.emit('order:new', order);

    } else if (extracted.intent === 'update_status') {
      const order = await Order.findOneAndUpdate(
        { orderId: { $regex: extracted.orderId, $options: 'i' } },
        { status: extracted.newStatus },
        { new: true }
      );

      if (!order) {
        return res.json({
          type: 'error',
          message: `❌ Order ${extracted.orderId} not found. Please check the order ID.`
        });
      }

      result = {
        type: 'status_updated',
        message: `✅ Order ${order.orderId} status updated to "${order.status}"`,
        order: {
          orderId: order.orderId,
          partName: order.partName,
          status: order.status,
        }
      };

      req.io.emit('order:updated', order);

    } else if (extracted.intent === 'quality_log') {
      const order = await Order.findOneAndUpdate(
        { orderId: { $regex: extracted.orderId, $options: 'i' } },
        {
          $push: {
            qualityNotes: {
              note: extracted.qualityNote,
              timestamp: new Date(),
              addedBy: 'Operations',
            }
          }
        },
        { new: true }
      );

      if (!order) {
        return res.json({
          type: 'error',
          message: `❌ Order ${extracted.orderId} not found`
        });
      }

      await QualityLog.create({
        orderId: order.orderId,
        note: extracted.qualityNote,
        result: extracted.qualityNote.toLowerCase().includes('fail')
          ? 'Failed' : 'Passed',
      });

      result = {
        type: 'quality_logged',
        message: `✅ Quality log added to Order ${order.orderId}`,
        order: {
          orderId: order.orderId,
          partName: order.partName,
          latestQualityNote: extracted.qualityNote,
        }
      };

      req.io.emit('order:quality_updated', order);

    } else if (extracted.intent === 'query_orders') {
      let orders;
      const queryType = extracted.queryType?.toLowerCase() || '';

      if (queryType.includes('accept')) {
        orders = await Order.find({ status: 'Accepted' });
      } else if (queryType.includes('review')) {
        orders = await Order.find({ status: 'In Review' });
      } else if (queryType.includes('receiv')) {
        orders = await Order.find({ status: 'Received' });
      } else {
        orders = await Order.find({})
          .sort({ createdAt: -1 })
          .limit(10);
      }

      result = {
        type: 'query_result',
        message: `📋 Found ${orders.length} order(s)`,
        orders: orders.map(o => ({
          orderId: o.orderId,
          partName: o.partName,
          quantity: o.quantity,
          status: o.status,
          deadline: o.deadline,
        }))
      };

    } else {
      result = {
        type: 'unknown',
        message: "I didn't understand that. Try:\n• 'I need 200 titanium flanges by July 20'\n• 'Mark order #1 as accepted'\n• 'Quality update on order #1 — passed inspection'\n• 'Show all accepted orders'"
      };
    }

    res.json({ success: true, extracted, result });

  } catch (err) {
    console.error('Chat error:', err.message);
    res.status(500).json({
      error: 'Failed to process message',
      details: err.message
    });
  }
};

module.exports = { processChat };