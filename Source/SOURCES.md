# Shinjuku Yakitori and Gung The Palace

The [full site](https://github.com/kunal4060/shinjuku-yakitori-full-site/tree/ae897002ed8e556f987f06b54a4ceb4a2ac22746) supplies the app, paper and lantern theme, illustrations, fonts, and original sample menu. The [restaurant asset collection](https://github.com/kunal4060/shinjuku-yakitori-full-site/tree/14f3dcb6203e45580d073a1cd75e27e1261c2e02/website-assets) supplies the additions below.

| Guest feature | Material in website-assets |
| --- | --- |
| Chef profile and gallery | INFORMATION.md, images/chef-and-team and images/restaurant-gallery |
| Sushi and skewer gallery photos | images/dishes |
| Hours, requests and advance booking | pages-text/reserve-table.md and pages-text/contact.md |
| Gung The Palace | pages-text/gung-the-palace.md and menu/gung-the-palace-menu.pdf |
| Inside Shinjuku | videos/restaurant-video-shinjuku-yakitori.mp4 and restaurant-photo-img-20260825-wa0010023.png |

The local MP4 is a silent, compressed copy of the supplied clip. Its poster and the story thumbnail are stills from that clip. Guests load the film only when they press play.

The printed reader uses all 20 PDF pages, including covers. It loads one page or a pair at a time. Its PDF button delivers the original document. If the restaurant issues a new edition, replace public/media/gung-menu.pdf, regenerate public/media/pages/gung-01.webp onward and update the page names in app/PrintedMenu.tsx. The owner editor manages the searchable dishes separately.

The 12 Korean selections come from pages 2, 9, 11 and 16. Descriptions are adapted for the web. The marked vegetarian preparations must be requested expressly. The other 26 dishes retain the project's sample prices. Existing published menus stay intact when this code is installed. A fresh database starts with all 38 selections. On an existing database, use the owner editor to review and add the Korean selections to the current catalogue.

The booking form uses Pune time, daily 11 AM to 11 PM. The final request slot is 10:30 PM. The group button starts at six guests and allows changes. Guests send their own requests and wait for the restaurant to confirm seating, prices and availability.
