package payment

import (
	"fmt"
	"html"
	"strings"
)

type OrderEmailItem struct {
	ProductName string
	SKU         string
	Quantity    int
	UnitPrice   float64
}

type OrderEmailDetails struct {
	OrderID    string
	Subtotal   float64
	Discount   float64
	CouponCode string
	Total      float64
	Items      []OrderEmailItem
}

func BuildOrderEmail(details OrderEmailDetails) string {
	var items strings.Builder

	for _, item := range details.Items {
		fmt.Fprintf(&items, `
            <tr>
                <td style="padding: 16px 12px; border-bottom: 1px solid #eeeeee; color: #222222; font-size: 14px;">
                    %s
                    <div style="color: #888888; font-size: 12px; margin-top: 5px;">SKU: %s</div>
                </td>
                <td align="center" style="padding: 16px 8px; border-bottom: 1px solid #eeeeee; color: #555555; font-size: 14px;">
                    %d
                </td>
                <td align="right" style="padding: 16px 12px; border-bottom: 1px solid #eeeeee; color: #555555; font-size: 14px;">
                    $%.2f
                </td>
                <td align="right" style="padding: 16px 12px; border-bottom: 1px solid #eeeeee; color: #111111; font-size: 14px; font-weight: 600;">
                    $%.2f
                </td>
            </tr>`,
			html.EscapeString(item.ProductName),
			html.EscapeString(item.SKU),
			item.Quantity,
			item.UnitPrice,
			item.UnitPrice*float64(item.Quantity),
		)
	}

	couponRow := ""
	if details.Discount > 0 {
		couponInfo := ""
		if details.CouponCode != "" {
			couponInfo = fmt.Sprintf(
				`<div style="font-size: 12px; color: #888888; margin-top: 4px;">Coupon: %s</div>`,
				html.EscapeString(details.CouponCode),
			)
		}

		couponRow = fmt.Sprintf(`
            <tr>
                <td style="padding: 10px 0; color: #777777; font-size: 14px;">
                    Discount %s
                </td>
                <td align="right" style="padding: 10px 0; color: #16a34a; font-size: 14px; font-weight: 600;">
                    -$%.2f
                </td>
            </tr>`,
			couponInfo,
			details.Discount,
		)
	}

	return fmt.Sprintf(`<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Order Confirmation</title>
</head>
<body style="margin:0; padding:0; background-color:#f4f4f4; font-family:Arial, Helvetica, sans-serif;">

<table width="100%%" cellpadding="0" cellspacing="0" border="0" style="background-color:#f4f4f4; padding:40px 12px;">
<tr>
<td align="center">

<table width="100%%" cellpadding="0" cellspacing="0" border="0" style="max-width:620px; background-color:#ffffff; border-radius:8px; overflow:hidden;">

    <!-- Header -->
    <tr>
        <td style="background-color:#111111; padding:32px 36px;">
            <div style="color:#ffffff; font-size:24px; font-weight:700; letter-spacing:1px;">
                STORE<span style="color:#888888;">.</span>
            </div>
            <div style="color:#aaaaaa; font-size:12px; margin-top:8px; letter-spacing:2px;">
                ORDER CONFIRMATION
            </div>
        </td>
    </tr>

    <!-- Main Content -->
    <tr>
        <td style="padding:36px 36px 20px;">
            <h1 style="margin:0; color:#111111; font-size:26px; font-weight:700;">
                Thank you for your order!
            </h1>
            <p style="margin:12px 0 0; color:#777777; font-size:14px; line-height:1.7;">
                Your order has been successfully placed. Here is a summary of your purchase.
            </p>

            <table width="100%%" cellpadding="0" cellspacing="0" style="margin-top:28px; background-color:#f7f7f7; border-radius:6px;">
                <tr>
                    <td style="padding:16px 18px;">
                        <div style="color:#888888; font-size:11px; letter-spacing:1px; text-transform:uppercase;">
                            Order Number
                        </div>
                        <div style="color:#111111; font-size:15px; font-weight:700; margin-top:6px;">
                            #%s
                        </div>
                    </td>
                    <td align="right" style="padding:16px 18px;">
                        <div style="color:#888888; font-size:11px; letter-spacing:1px; text-transform:uppercase;">
                            Order Status
                        </div>
                        <div style="color:#111111; font-size:13px; font-weight:600; margin-top:6px;">
                            Confirmed
                        </div>
                    </td>
                </tr>
            </table>
        </td>
    </tr>

    <!-- Items -->
    <tr>
        <td style="padding:12px 36px 20px;">
            <h2 style="margin:0 0 18px; color:#111111; font-size:17px;">
                Order Summary
            </h2>

            <table width="100%%" cellpadding="0" cellspacing="0" border="0">
                <thead>
                    <tr style="background-color:#111111;">
                        <th align="left" style="padding:13px 12px; color:#ffffff; font-size:11px; font-weight:600;">PRODUCT</th>
                        <th align="center" style="padding:13px 8px; color:#ffffff; font-size:11px; font-weight:600;">QTY</th>
                        <th align="right" style="padding:13px 12px; color:#ffffff; font-size:11px; font-weight:600;">PRICE</th>
                        <th align="right" style="padding:13px 12px; color:#ffffff; font-size:11px; font-weight:600;">TOTAL</th>
                    </tr>
                </thead>
                <tbody>
                    %s
                </tbody>
            </table>
        </td>
    </tr>

    <!-- Totals -->
    <tr>
        <td style="padding:10px 36px 32px;">
            <table width="100%%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                    <td style="padding:10px 0; color:#777777; font-size:14px;">Subtotal</td>
                    <td align="right" style="padding:10px 0; color:#333333; font-size:14px;">$%.2f</td>
                </tr>

                %s

                <tr>
                    <td style="padding:10px 0; color:#777777; font-size:14px;">Shipping</td>
                    <td align="right" style="padding:10px 0; color:#16a34a; font-size:14px; font-weight:600;">FREE</td>
                </tr>
            </table>

            <table width="100%%" cellpadding="0" cellspacing="0" style="margin-top:16px; background-color:#111111; border-radius:6px;">
                <tr>
                    <td style="padding:20px;">
                        <div style="color:#aaaaaa; font-size:12px; letter-spacing:1px; text-transform:uppercase;">
                            Total Amount
                        </div>
                        <div style="color:#ffffff; font-size:28px; font-weight:700; margin-top:8px;">
                            $%.2f
                        </div>
                    </td>
                </tr>
            </table>
        </td>
    </tr>

    <!-- Footer -->
    <tr>
        <td style="background-color:#f7f7f7; padding:26px 36px; text-align:center; border-top:1px solid #eeeeee;">
            <p style="margin:0; color:#333333; font-size:13px; font-weight:600;">
                Thank you for shopping with us.
            </p>
            <p style="margin:8px 0 0; color:#999999; font-size:12px; line-height:1.6;">
                If you have any questions about your order, please contact our support team.
            </p>
            <p style="margin:18px 0 0; color:#bbbbbb; font-size:11px;">
                © 2027 STORE. All rights reserved.
            </p>
        </td>
    </tr>

</table>

</td>
</tr>
</table>

</body>
</html>`,
		html.EscapeString(details.OrderID),
		items.String(),
		details.Subtotal,
		couponRow,
		details.Total,
	)
}
