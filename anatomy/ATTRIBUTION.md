# Anatomy Atlas — Model attribution

BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International.

- Original dataset: https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html
- License: https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html
- CC BY 4.0: https://creativecommons.org/licenses/by/4.0/
- Publication: Mitsuhashi et al. (2009), BodyParts3D: 3D structure database for anatomical concepts. https://doi.org/10.1093/nar/gkn613
- Browser-ready, CC BY 4.0 derivative geometry: https://github.com/ashemag/human-atlas/tree/1c38bf35c254a891200d3cedecfd57abebe83d8d
- Upstream attribution: https://github.com/ashemag/human-atlas/blob/1c38bf35c254a891200d3cedecfd57abebe83d8d/public/ATTRIBUTION.md

The fifteen gzip-compressed binary chunks are copied byte-for-byte from the pinned Human Atlas data release (source BodyParts3D 4.0). That data conversion changed coordinate axes/units, simplified meshes, quantized normals, and packed binary chunks. ATLAS uses its own Japanese/English labels, curated anatomical grouping, coordinate normalization, original interface and exploded layout. No Human Atlas user-interface code was copied. The original anatomy positions are preserved in the assembled state; the exploded positions are illustrative. Overview retains the 52 curated groups; the detailed viewer indexes all 2,234 original meshes from the converted source, with English names, FMA identifiers and Japanese labels where mapped. Same-name meshes have disambiguating numbers; system assignments are inherited from source with minor corrections, and location filters are spatial approximations. Named concepts are search aliases, not separate mesh geometries. The body represents an adult male reference; the source data is not a complete atlas, and lungs/liver show internal structures rather than complete external surfaces. Not a clinical model.
