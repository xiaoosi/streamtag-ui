---
'streamtag-ui': patch
---

Index object fields once per read to avoid repeatedly scanning sibling tags when decoding wide component props.
