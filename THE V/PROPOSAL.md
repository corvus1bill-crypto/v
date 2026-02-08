To make the search "scan the explore page as well," I need to modify the search logic and the Search Modal in `HomePage.tsx`. These parts of the code are located outside the specific button element you currently have selected.

I need to:
1.  Import the Explore/Venture posts into the Home page.
2.  Update the search functionality to look through both your Feed and the Explore posts.
3.  Handle opening Explore posts (since they aren't in your main feed) likely by opening them in a full-screen view.

May I proceed with modifying the `HomePage.tsx` file to implement this global search?