import type { FnoStock } from "./types";

// Complete list of NSE F&O stocks (180+ stocks)
export const FNO_STOCKS: FnoStock[] = [
  // INDICES
  { symbol: "NIFTY", name: "Nifty 50", instrumentKey: "NSE_INDEX|Nifty 50" },
  { symbol: "BANKNIFTY", name: "Bank Nifty", instrumentKey: "NSE_INDEX|Nifty Bank" },
  { symbol: "FINNIFTY", name: "Fin Nifty", instrumentKey: "NSE_INDEX|Nifty Fin Service" },
  { symbol: "MIDCPNIFTY", name: "MidCap Nifty", instrumentKey: "NSE_INDEX|NIFTY MID SELECT" },
  
  // A
  { symbol: "AARTIIND", name: "Aarti Industries", instrumentKey: "NSE_EQ|INE769A01020" },
  { symbol: "ABB", name: "ABB India", instrumentKey: "NSE_EQ|INE117A01022" },
  { symbol: "ABBOTINDIA", name: "Abbott India", instrumentKey: "NSE_EQ|INE358A01014" },
  { symbol: "ABCAPITAL", name: "Aditya Birla Capital", instrumentKey: "NSE_EQ|INE674K01013" },
  { symbol: "ABFRL", name: "Aditya Birla Fashion", instrumentKey: "NSE_EQ|INE647O01011" },
  { symbol: "ACC", name: "ACC Limited", instrumentKey: "NSE_EQ|INE012A01025" },
  { symbol: "ADANIENT", name: "Adani Enterprises", instrumentKey: "NSE_EQ|INE423A01024" },
  { symbol: "ADANIGREEN", name: "Adani Green Energy", instrumentKey: "NSE_EQ|INE364U01010" },
  { symbol: "ADANIPORTS", name: "Adani Ports", instrumentKey: "NSE_EQ|INE742F01042" },
  { symbol: "ALKEM", name: "Alkem Laboratories", instrumentKey: "NSE_EQ|INE540L01014" },
  { symbol: "AMBUJACEM", name: "Ambuja Cements", instrumentKey: "NSE_EQ|INE079A01024" },
  { symbol: "APOLLOHOSP", name: "Apollo Hospitals", instrumentKey: "NSE_EQ|INE437A01024" },
  { symbol: "APOLLOTYRE", name: "Apollo Tyres", instrumentKey: "NSE_EQ|INE438A01022" },
  { symbol: "ASHOKLEY", name: "Ashok Leyland", instrumentKey: "NSE_EQ|INE208A01029" },
  { symbol: "ASIANPAINT", name: "Asian Paints", instrumentKey: "NSE_EQ|INE021A01026" },
  { symbol: "ASTRAL", name: "Astral Limited", instrumentKey: "NSE_EQ|INE006I01046" },
  { symbol: "ATUL", name: "Atul Limited", instrumentKey: "NSE_EQ|INE100A01010" },
  { symbol: "AUBANK", name: "AU Small Finance Bank", instrumentKey: "NSE_EQ|INE949L01017" },
  { symbol: "AUROPHARMA", name: "Aurobindo Pharma", instrumentKey: "NSE_EQ|INE406A01037" },
  { symbol: "AXISBANK", name: "Axis Bank", instrumentKey: "NSE_EQ|INE238A01034" },
  
  // B
  { symbol: "BAJAJ-AUTO", name: "Bajaj Auto", instrumentKey: "NSE_EQ|INE917I01010" },
  { symbol: "BAJAJFINSV", name: "Bajaj Finserv", instrumentKey: "NSE_EQ|INE918I01026" },
  { symbol: "BAJFINANCE", name: "Bajaj Finance", instrumentKey: "NSE_EQ|INE296A01024" },
  { symbol: "BALKRISIND", name: "Balkrishna Industries", instrumentKey: "NSE_EQ|INE787D01026" },
  { symbol: "BALRAMCHIN", name: "Balrampur Chini Mills", instrumentKey: "NSE_EQ|INE119A01028" },
  { symbol: "BANDHANBNK", name: "Bandhan Bank", instrumentKey: "NSE_EQ|INE545U01014" },
  { symbol: "BANKBARODA", name: "Bank of Baroda", instrumentKey: "NSE_EQ|INE028A01039" },
  { symbol: "BATAINDIA", name: "Bata India", instrumentKey: "NSE_EQ|INE176A01028" },
  { symbol: "BEL", name: "Bharat Electronics", instrumentKey: "NSE_EQ|INE263A01024" },
  { symbol: "BERGEPAINT", name: "Berger Paints", instrumentKey: "NSE_EQ|INE463A01038" },
  { symbol: "BHARATFORG", name: "Bharat Forge", instrumentKey: "NSE_EQ|INE465A01025" },
  { symbol: "BHARTIARTL", name: "Bharti Airtel", instrumentKey: "NSE_EQ|INE397D01024" },
  { symbol: "BHEL", name: "BHEL", instrumentKey: "NSE_EQ|INE257A01026" },
  { symbol: "BIOCON", name: "Biocon", instrumentKey: "NSE_EQ|INE376G01013" },
  { symbol: "BOSCHLTD", name: "Bosch Limited", instrumentKey: "NSE_EQ|INE323A01026" },
  { symbol: "BPCL", name: "BPCL", instrumentKey: "NSE_EQ|INE029A01011" },
  { symbol: "BRITANNIA", name: "Britannia Industries", instrumentKey: "NSE_EQ|INE216A01030" },
  { symbol: "BSOFT", name: "Birlasoft", instrumentKey: "NSE_EQ|INE836A01035" },
  
  // C
  { symbol: "CANBK", name: "Canara Bank", instrumentKey: "NSE_EQ|INE476A01022" },
  { symbol: "CANFINHOME", name: "Can Fin Homes", instrumentKey: "NSE_EQ|INE477A01020" },
  { symbol: "CHAMBLFERT", name: "Chambal Fertilizers", instrumentKey: "NSE_EQ|INE085A01013" },
  { symbol: "CHOLAFIN", name: "Cholamandalam Finance", instrumentKey: "NSE_EQ|INE121A01024" },
  { symbol: "CIPLA", name: "Cipla", instrumentKey: "NSE_EQ|INE059A01026" },
  { symbol: "COALINDIA", name: "Coal India", instrumentKey: "NSE_EQ|INE522F01014" },
  { symbol: "COFORGE", name: "Coforge", instrumentKey: "NSE_EQ|INE591G01017" },
  { symbol: "COLPAL", name: "Colgate-Palmolive", instrumentKey: "NSE_EQ|INE259A01022" },
  { symbol: "CONCOR", name: "Container Corp", instrumentKey: "NSE_EQ|INE111A01025" },
  { symbol: "COROMANDEL", name: "Coromandel International", instrumentKey: "NSE_EQ|INE169A01031" },
  { symbol: "CROMPTON", name: "Crompton Greaves CE", instrumentKey: "NSE_EQ|INE299U01018" },
  { symbol: "CUB", name: "City Union Bank", instrumentKey: "NSE_EQ|INE491A01021" },
  { symbol: "CUMMINSIND", name: "Cummins India", instrumentKey: "NSE_EQ|INE298A01020" },
  
  // D
  { symbol: "DABUR", name: "Dabur India", instrumentKey: "NSE_EQ|INE016A01026" },
  { symbol: "DALBHARAT", name: "Dalmia Bharat", instrumentKey: "NSE_EQ|INE439HO1020" },
  { symbol: "DEEPAKNTR", name: "Deepak Nitrite", instrumentKey: "NSE_EQ|INE288B01029" },
  { symbol: "DELTACORP", name: "Delta Corp", instrumentKey: "NSE_EQ|INE124G01033" },
  { symbol: "DEVYANI", name: "Devyani International", instrumentKey: "NSE_EQ|INE872J01018" },
  { symbol: "DIVISLAB", name: "Divi's Laboratories", instrumentKey: "NSE_EQ|INE361B01024" },
  { symbol: "DIXON", name: "Dixon Technologies", instrumentKey: "NSE_EQ|INE935N01020" },
  { symbol: "DLF", name: "DLF Limited", instrumentKey: "NSE_EQ|INE271C01023" },
  { symbol: "DRREDDY", name: "Dr. Reddy's Labs", instrumentKey: "NSE_EQ|INE089A01023" },
  
  // E
  { symbol: "EICHERMOT", name: "Eicher Motors", instrumentKey: "NSE_EQ|INE066A01021" },
  { symbol: "ESCORTS", name: "Escorts Kubota", instrumentKey: "NSE_EQ|INE042A01014" },
  { symbol: "EXIDEIND", name: "Exide Industries", instrumentKey: "NSE_EQ|INE302A01020" },
  
  // F
  { symbol: "FEDERALBNK", name: "Federal Bank", instrumentKey: "NSE_EQ|INE171A01029" },
  
  // G
  { symbol: "GAIL", name: "GAIL India", instrumentKey: "NSE_EQ|INE129A01019" },
  { symbol: "GLENMARK", name: "Glenmark Pharma", instrumentKey: "NSE_EQ|INE935A01035" },
  { symbol: "GMRINFRA", name: "GMR Airports Infra", instrumentKey: "NSE_EQ|INE776C01039" },
  { symbol: "GNFC", name: "GNFC", instrumentKey: "NSE_EQ|INE113A01013" },
  { symbol: "GODREJCP", name: "Godrej Consumer", instrumentKey: "NSE_EQ|INE102D01028" },
  { symbol: "GODREJPROP", name: "Godrej Properties", instrumentKey: "NSE_EQ|INE484J01027" },
  { symbol: "GRANULES", name: "Granules India", instrumentKey: "NSE_EQ|INE101D01020" },
  { symbol: "GRASIM", name: "Grasim Industries", instrumentKey: "NSE_EQ|INE047A01021" },
  { symbol: "GUJGASLTD", name: "Gujarat Gas", instrumentKey: "NSE_EQ|INE844O01030" },
  
  // H
  { symbol: "HAL", name: "Hindustan Aeronautics", instrumentKey: "NSE_EQ|INE066F01020" },
  { symbol: "HAVELLS", name: "Havells India", instrumentKey: "NSE_EQ|INE176B01034" },
  { symbol: "HCLTECH", name: "HCL Technologies", instrumentKey: "NSE_EQ|INE860A01027" },
  { symbol: "HDFC", name: "HDFC Limited", instrumentKey: "NSE_EQ|INE001A01036" },
  { symbol: "HDFCAMC", name: "HDFC AMC", instrumentKey: "NSE_EQ|INE127D01025" },
  { symbol: "HDFCBANK", name: "HDFC Bank", instrumentKey: "NSE_EQ|INE040A01034" },
  { symbol: "HDFCLIFE", name: "HDFC Life", instrumentKey: "NSE_EQ|INE795G01014" },
  { symbol: "HEROMOTOCO", name: "Hero MotoCorp", instrumentKey: "NSE_EQ|INE158A01026" },
  { symbol: "HINDALCO", name: "Hindalco Industries", instrumentKey: "NSE_EQ|INE038A01020" },
  { symbol: "HINDCOPPER", name: "Hindustan Copper", instrumentKey: "NSE_EQ|INE531E01026" },
  { symbol: "HINDPETRO", name: "HPCL", instrumentKey: "NSE_EQ|INE094A01015" },
  { symbol: "HINDUNILVR", name: "Hindustan Unilever", instrumentKey: "NSE_EQ|INE030A01027" },
  { symbol: "HONAUT", name: "Honeywell Automation", instrumentKey: "NSE_EQ|INE671A01010" },
  
  // I
  { symbol: "IBULHSGFIN", name: "Indiabulls Housing", instrumentKey: "NSE_EQ|INE148I01020" },
  { symbol: "ICICIBANK", name: "ICICI Bank", instrumentKey: "NSE_EQ|INE090A01021" },
  { symbol: "ICICIGI", name: "ICICI Lombard", instrumentKey: "NSE_EQ|INE765G01017" },
  { symbol: "ICICIPRULI", name: "ICICI Prudential Life", instrumentKey: "NSE_EQ|INE726G01019" },
  { symbol: "IDEA", name: "Vodafone Idea", instrumentKey: "NSE_EQ|INE669E01016" },
  { symbol: "IDFC", name: "IDFC Limited", instrumentKey: "NSE_EQ|INE043D01016" },
  { symbol: "IDFCFIRSTB", name: "IDFC First Bank", instrumentKey: "NSE_EQ|INE092T01019" },
  { symbol: "IEX", name: "Indian Energy Exchange", instrumentKey: "NSE_EQ|INE022Q01020" },
  { symbol: "IGL", name: "Indraprastha Gas", instrumentKey: "NSE_EQ|INE203G01027" },
  { symbol: "INDHOTEL", name: "Indian Hotels", instrumentKey: "NSE_EQ|INE053A01029" },
  { symbol: "INDIACEM", name: "India Cements", instrumentKey: "NSE_EQ|INE383A01012" },
  { symbol: "INDIAMART", name: "IndiaMART InterMESH", instrumentKey: "NSE_EQ|INE933S01016" },
  { symbol: "INDIGO", name: "InterGlobe Aviation", instrumentKey: "NSE_EQ|INE646L01027" },
  { symbol: "INDUSINDBK", name: "IndusInd Bank", instrumentKey: "NSE_EQ|INE095A01012" },
  { symbol: "INDUSTOWER", name: "Indus Towers", instrumentKey: "NSE_EQ|INE121J01017" },
  { symbol: "INFY", name: "Infosys", instrumentKey: "NSE_EQ|INE009A01021" },
  { symbol: "IOC", name: "Indian Oil Corp", instrumentKey: "NSE_EQ|INE242A01010" },
  { symbol: "IPCALAB", name: "IPCA Laboratories", instrumentKey: "NSE_EQ|INE571A01020" },
  { symbol: "IRCTC", name: "IRCTC", instrumentKey: "NSE_EQ|INE335Y01020" },
  { symbol: "ITC", name: "ITC Limited", instrumentKey: "NSE_EQ|INE154A01025" },
  
  // J
  { symbol: "JINDALSTEL", name: "Jindal Steel & Power", instrumentKey: "NSE_EQ|INE749A01030" },
  { symbol: "JKCEMENT", name: "JK Cement", instrumentKey: "NSE_EQ|INE823G01014" },
  { symbol: "JSWSTEEL", name: "JSW Steel", instrumentKey: "NSE_EQ|INE019A01038" },
  { symbol: "JUBLFOOD", name: "Jubilant FoodWorks", instrumentKey: "NSE_EQ|INE797F01020" },
  
  // K
  { symbol: "KOTAKBANK", name: "Kotak Mahindra Bank", instrumentKey: "NSE_EQ|INE237A01028" },
  
  // L
  { symbol: "LALPATHLAB", name: "Dr Lal PathLabs", instrumentKey: "NSE_EQ|INE600L01024" },
  { symbol: "LAURUSLABS", name: "Laurus Labs", instrumentKey: "NSE_EQ|INE947Q01028" },
  { symbol: "LICHSGFIN", name: "LIC Housing Finance", instrumentKey: "NSE_EQ|INE115A01026" },
  { symbol: "LICI", name: "LIC India", instrumentKey: "NSE_EQ|INE0J1Y01017" },
  { symbol: "LT", name: "Larsen & Toubro", instrumentKey: "NSE_EQ|INE018A01030" },
  { symbol: "LTFH", name: "L&T Finance Holdings", instrumentKey: "NSE_EQ|INE498L01015" },
  { symbol: "LTIM", name: "LTIMindtree", instrumentKey: "NSE_EQ|INE214T01019" },
  { symbol: "LTTS", name: "L&T Technology Services", instrumentKey: "NSE_EQ|INE010V01017" },
  { symbol: "LUPIN", name: "Lupin", instrumentKey: "NSE_EQ|INE326A01037" },
  
  // M
  { symbol: "M&M", name: "Mahindra & Mahindra", instrumentKey: "NSE_EQ|INE101A01026" },
  { symbol: "M&MFIN", name: "M&M Financial", instrumentKey: "NSE_EQ|INE774D01024" },
  { symbol: "MANAPPURAM", name: "Manappuram Finance", instrumentKey: "NSE_EQ|INE522D01027" },
  { symbol: "MARICO", name: "Marico", instrumentKey: "NSE_EQ|INE196A01026" },
  { symbol: "MARUTI", name: "Maruti Suzuki", instrumentKey: "NSE_EQ|INE585B01010" },
  { symbol: "MCDOWELL-N", name: "United Spirits", instrumentKey: "NSE_EQ|INE854D01024" },
  { symbol: "MCX", name: "Multi Commodity Exchange", instrumentKey: "NSE_EQ|INE745G01035" },
  { symbol: "METROPOLIS", name: "Metropolis Healthcare", instrumentKey: "NSE_EQ|INE112L01020" },
  { symbol: "MFSL", name: "Max Financial Services", instrumentKey: "NSE_EQ|INE180A01020" },
  { symbol: "MGL", name: "Mahanagar Gas", instrumentKey: "NSE_EQ|INE002S01010" },
  { symbol: "MOTHERSON", name: "Motherson Sumi Wiring", instrumentKey: "NSE_EQ|INE775A01035" },
  { symbol: "MPHASIS", name: "Mphasis", instrumentKey: "NSE_EQ|INE356A01018" },
  { symbol: "MRF", name: "MRF Limited", instrumentKey: "NSE_EQ|INE883A01011" },
  { symbol: "MUTHOOTFIN", name: "Muthoot Finance", instrumentKey: "NSE_EQ|INE414G01012" },
  
  // N
  { symbol: "NAM-INDIA", name: "Nippon Life India AMC", instrumentKey: "NSE_EQ|INE298J01013" },
  { symbol: "NATIONALUM", name: "National Aluminium", instrumentKey: "NSE_EQ|INE139A01034" },
  { symbol: "NAUKRI", name: "Info Edge India", instrumentKey: "NSE_EQ|INE663F01024" },
  { symbol: "NAVINFLUOR", name: "Navin Fluorine", instrumentKey: "NSE_EQ|INE048G01026" },
  { symbol: "NESTLEIND", name: "Nestle India", instrumentKey: "NSE_EQ|INE239A01016" },
  { symbol: "NMDC", name: "NMDC", instrumentKey: "NSE_EQ|INE584A01023" },
  { symbol: "NTPC", name: "NTPC Limited", instrumentKey: "NSE_EQ|INE733E01010" },
  
  // O
  { symbol: "OBEROIRLTY", name: "Oberoi Realty", instrumentKey: "NSE_EQ|INE093I01010" },
  { symbol: "OFSS", name: "Oracle Financial Services", instrumentKey: "NSE_EQ|INE881D01027" },
  { symbol: "ONGC", name: "ONGC", instrumentKey: "NSE_EQ|INE213A01029" },
  
  // P
  { symbol: "PAGEIND", name: "Page Industries", instrumentKey: "NSE_EQ|INE761H01022" },
  { symbol: "PEL", name: "Piramal Enterprises", instrumentKey: "NSE_EQ|INE140A01024" },
  { symbol: "PERSISTENT", name: "Persistent Systems", instrumentKey: "NSE_EQ|INE262H01013" },
  { symbol: "PETRONET", name: "Petronet LNG", instrumentKey: "NSE_EQ|INE347G01014" },
  { symbol: "PFC", name: "Power Finance Corp", instrumentKey: "NSE_EQ|INE134E01011" },
  { symbol: "PIDILITIND", name: "Pidilite Industries", instrumentKey: "NSE_EQ|INE318A01026" },
  { symbol: "PIIND", name: "PI Industries", instrumentKey: "NSE_EQ|INE603J01030" },
  { symbol: "PNB", name: "Punjab National Bank", instrumentKey: "NSE_EQ|INE160A01022" },
  { symbol: "POLYCAB", name: "Polycab India", instrumentKey: "NSE_EQ|INE455K01017" },
  { symbol: "POWERGRID", name: "Power Grid Corp", instrumentKey: "NSE_EQ|INE752E01010" },
  { symbol: "PVRINOX", name: "PVR INOX", instrumentKey: "NSE_EQ|INE191H01014" },
  
  // R
  { symbol: "RAIN", name: "Rain Industries", instrumentKey: "NSE_EQ|INE855B01025" },
  { symbol: "RAMCOCEM", name: "Ramco Cements", instrumentKey: "NSE_EQ|INE331A01037" },
  { symbol: "RBLBANK", name: "RBL Bank", instrumentKey: "NSE_EQ|INE976G01028" },
  { symbol: "RECLTD", name: "REC Limited", instrumentKey: "NSE_EQ|INE020B01018" },
  { symbol: "RELIANCE", name: "Reliance Industries", instrumentKey: "NSE_EQ|INE002A01018" },
  
  // S
  { symbol: "SAIL", name: "Steel Authority of India", instrumentKey: "NSE_EQ|INE114A01011" },
  { symbol: "SBICARD", name: "SBI Cards", instrumentKey: "NSE_EQ|INE018E01016" },
  { symbol: "SBILIFE", name: "SBI Life Insurance", instrumentKey: "NSE_EQ|INE123W01016" },
  { symbol: "SBIN", name: "State Bank of India", instrumentKey: "NSE_EQ|INE062A01020" },
  { symbol: "SHREECEM", name: "Shree Cement", instrumentKey: "NSE_EQ|INE070A01015" },
  { symbol: "SHRIRAMFIN", name: "Shriram Finance", instrumentKey: "NSE_EQ|INE721A01013" },
  { symbol: "SIEMENS", name: "Siemens", instrumentKey: "NSE_EQ|INE003A01024" },
  { symbol: "SRF", name: "SRF Limited", instrumentKey: "NSE_EQ|INE647A01010" },
  { symbol: "SUNPHARMA", name: "Sun Pharma", instrumentKey: "NSE_EQ|INE044A01036" },
  { symbol: "SUNTV", name: "Sun TV Network", instrumentKey: "NSE_EQ|INE424H01027" },
  { symbol: "SYNGENE", name: "Syngene International", instrumentKey: "NSE_EQ|INE398R01022" },
  
  // T
  { symbol: "TATACHEM", name: "Tata Chemicals", instrumentKey: "NSE_EQ|INE092A01019" },
  { symbol: "TATACOMM", name: "Tata Communications", instrumentKey: "NSE_EQ|INE151A01013" },
  { symbol: "TATACONSUM", name: "Tata Consumer Products", instrumentKey: "NSE_EQ|INE192A01025" },
  { symbol: "TATAELXSI", name: "Tata Elxsi", instrumentKey: "NSE_EQ|INE670A01012" },
  { symbol: "TATAMOTORS", name: "Tata Motors", instrumentKey: "NSE_EQ|INE155A01022" },
  { symbol: "TATAPOWER", name: "Tata Power", instrumentKey: "NSE_EQ|INE245A01021" },
  { symbol: "TATASTEEL", name: "Tata Steel", instrumentKey: "NSE_EQ|INE081A01020" },
  { symbol: "TCS", name: "Tata Consultancy Services", instrumentKey: "NSE_EQ|INE467B01029" },
  { symbol: "TECHM", name: "Tech Mahindra", instrumentKey: "NSE_EQ|INE669C01036" },
  { symbol: "TITAN", name: "Titan Company", instrumentKey: "NSE_EQ|INE280A01028" },
  { symbol: "TORNTPHARM", name: "Torrent Pharma", instrumentKey: "NSE_EQ|INE685A01028" },
  { symbol: "TORNTPOWER", name: "Torrent Power", instrumentKey: "NSE_EQ|INE813H01021" },
  { symbol: "TRENT", name: "Trent", instrumentKey: "NSE_EQ|INE849A01020" },
  { symbol: "TVSMOTOR", name: "TVS Motor", instrumentKey: "NSE_EQ|INE494B01023" },
  
  // U
  { symbol: "UBL", name: "United Breweries", instrumentKey: "NSE_EQ|INE686F01025" },
  { symbol: "ULTRACEMCO", name: "UltraTech Cement", instrumentKey: "NSE_EQ|INE481G01011" },
  { symbol: "UNIONBANK", name: "Union Bank of India", instrumentKey: "NSE_EQ|INE692A01016" },
  { symbol: "UPL", name: "UPL Limited", instrumentKey: "NSE_EQ|INE628A01036" },
  
  // V
  { symbol: "VEDL", name: "Vedanta", instrumentKey: "NSE_EQ|INE205A01025" },
  { symbol: "VOLTAS", name: "Voltas", instrumentKey: "NSE_EQ|INE226A01021" },
  
  // W
  { symbol: "WIPRO", name: "Wipro", instrumentKey: "NSE_EQ|INE075A01022" },
  
  // Z
  { symbol: "ZEEL", name: "Zee Entertainment", instrumentKey: "NSE_EQ|INE256A01028" },
  { symbol: "ZOMATO", name: "Zomato", instrumentKey: "NSE_EQ|INE758T01015" },
  { symbol: "ZYDUSLIFE", name: "Zydus Lifesciences", instrumentKey: "NSE_EQ|INE010B01027" },
  
  // Additional F&O Stocks
  { symbol: "AAVAS", name: "Aavas Financiers", instrumentKey: "NSE_EQ|INE216P01012" },
  { symbol: "ADANIPOWER", name: "Adani Power", instrumentKey: "NSE_EQ|INE814H01011" },
  { symbol: "AJANTPHARM", name: "Ajanta Pharma", instrumentKey: "NSE_EQ|INE031B01049" },
  { symbol: "APLLTD", name: "Alembic Pharma", instrumentKey: "NSE_EQ|INE901L01018" },
  { symbol: "APLAPOLLO", name: "APL Apollo Tubes", instrumentKey: "NSE_EQ|INE702C01027" },
  { symbol: "ATGL", name: "Adani Total Gas", instrumentKey: "NSE_EQ|INE399L01023" },
  { symbol: "AWL", name: "Adani Wilmar", instrumentKey: "NSE_EQ|INE699H01024" },
  { symbol: "BHARATFORG", name: "Bharat Forge", instrumentKey: "NSE_EQ|INE465A01025" },
  { symbol: "BHEL", name: "BHEL", instrumentKey: "NSE_EQ|INE257A01026" },
  { symbol: "BSE", name: "BSE Limited", instrumentKey: "NSE_EQ|INE118H01025" },
  { symbol: "CGPOWER", name: "CG Power", instrumentKey: "NSE_EQ|INE067A01029" },
  { symbol: "CLEAN", name: "Clean Science", instrumentKey: "NSE_EQ|INE536Y01018" },
  { symbol: "CRISIL", name: "CRISIL", instrumentKey: "NSE_EQ|INE007A01025" },
  { symbol: "CYIENT", name: "Cyient", instrumentKey: "NSE_EQ|INE136B01020" },
  { symbol: "DMART", name: "Avenue Supermarts", instrumentKey: "NSE_EQ|INE192R01011" },
  { symbol: "EMAMILTD", name: "Emami", instrumentKey: "NSE_EQ|INE548C01032" },
  { symbol: "FINCABLES", name: "Finolex Cables", instrumentKey: "NSE_EQ|INE235A01022" },
  { symbol: "FORTIS", name: "Fortis Healthcare", instrumentKey: "NSE_EQ|INE061F01013" },
  { symbol: "FSL", name: "Firstsource Solutions", instrumentKey: "NSE_EQ|INE684F01012" },
  { symbol: "GICRE", name: "General Insurance Corp", instrumentKey: "NSE_EQ|INE481Y01014" },
  { symbol: "GILLETTE", name: "Gillette India", instrumentKey: "NSE_EQ|INE322A01010" },
  { symbol: "GSPL", name: "Gujarat State Petronet", instrumentKey: "NSE_EQ|INE246F01010" },
  { symbol: "GLAND", name: "Gland Pharma", instrumentKey: "NSE_EQ|INE068V01023" },
  { symbol: "HAPPSTMNDS", name: "Happiest Minds", instrumentKey: "NSE_EQ|INE419U01012" },
  { symbol: "HFCL", name: "HFCL Limited", instrumentKey: "NSE_EQ|INE548A01028" },
  { symbol: "HINDZINC", name: "Hindustan Zinc", instrumentKey: "NSE_EQ|INE267A01025" },
  { symbol: "HUDCO", name: "HUDCO", instrumentKey: "NSE_EQ|INE031A01017" },
  { symbol: "IIFL", name: "IIFL Finance", instrumentKey: "NSE_EQ|INE530B01024" },
  { symbol: "INDHOTEL", name: "Indian Hotels", instrumentKey: "NSE_EQ|INE053A01029" },
  { symbol: "INTELLECT", name: "Intellect Design Arena", instrumentKey: "NSE_EQ|INE306R01017" },
  { symbol: "IRFC", name: "Indian Railway Finance", instrumentKey: "NSE_EQ|INE053F01010" },
  { symbol: "JBCHEPHARM", name: "JB Chemicals", instrumentKey: "NSE_EQ|INE572A01028" },
  { symbol: "JSWENERGY", name: "JSW Energy", instrumentKey: "NSE_EQ|INE121E01018" },
  { symbol: "KALYANKJIL", name: "Kalyan Jewellers", instrumentKey: "NSE_EQ|INE303R01014" },
  { symbol: "KEI", name: "KEI Industries", instrumentKey: "NSE_EQ|INE878B01027" },
  { symbol: "KPITTECH", name: "KPIT Technologies", instrumentKey: "NSE_EQ|INE04I401011" },
  { symbol: "L&TFH", name: "L&T Finance Holdings", instrumentKey: "NSE_EQ|INE498L01015" },
  { symbol: "LINDEINDIA", name: "Linde India", instrumentKey: "NSE_EQ|INE473A01011" },
  { symbol: "LLOYDSME", name: "Lloyds Metals", instrumentKey: "NSE_EQ|INE093R01011" },
  { symbol: "LODHA", name: "Macrotech Developers", instrumentKey: "NSE_EQ|INE670K01029" },
  { symbol: "MAZDOCK", name: "Mazagon Dock Ship", instrumentKey: "NSE_EQ|INE249Z01012" },
  { symbol: "MEDANTA", name: "Global Health", instrumentKey: "NSE_EQ|INE995P01015" },
  { symbol: "MSUMI", name: "Motherson Sumi", instrumentKey: "NSE_EQ|INE775A01035" },
  { symbol: "NIACL", name: "New India Assurance", instrumentKey: "NSE_EQ|INE470Y01017" },
  { symbol: "NHPC", name: "NHPC", instrumentKey: "NSE_EQ|INE848E01016" },
  { symbol: "NLCINDIA", name: "NLC India", instrumentKey: "NSE_EQ|INE589A01014" },
  { symbol: "NYKAA", name: "FSN E-Commerce", instrumentKey: "NSE_EQ|INE388Y01029" },
  { symbol: "OIL", name: "Oil India", instrumentKey: "NSE_EQ|INE274J01014" },
  { symbol: "PAYTM", name: "One 97 Communications", instrumentKey: "NSE_EQ|INE982J01020" },
  { symbol: "PHOENIXLTD", name: "Phoenix Mills", instrumentKey: "NSE_EQ|INE211B01039" },
  { symbol: "PNBHOUSING", name: "PNB Housing Finance", instrumentKey: "NSE_EQ|INE572E01012" },
  { symbol: "POLICYBZR", name: "PB Fintech", instrumentKey: "NSE_EQ|INE417T01026" },
  { symbol: "PRESTIGE", name: "Prestige Estates", instrumentKey: "NSE_EQ|INE811K01011" },
  { symbol: "RADICO", name: "Radico Khaitan", instrumentKey: "NSE_EQ|INE944F01028" },
  { symbol: "RAYMOND", name: "Raymond", instrumentKey: "NSE_EQ|INE301A01014" },
  { symbol: "RECLTD", name: "REC Limited", instrumentKey: "NSE_EQ|INE020B01018" },
  { symbol: "SANOFI", name: "Sanofi India", instrumentKey: "NSE_EQ|INE058A01010" },
  { symbol: "SCHAEFFLER", name: "Schaeffler India", instrumentKey: "NSE_EQ|INE513A01022" },
  { symbol: "SJVN", name: "SJVN Limited", instrumentKey: "NSE_EQ|INE002L01015" },
  { symbol: "SONACOMS", name: "Sona BLW Precision", instrumentKey: "NSE_EQ|INE073K01018" },
  { symbol: "STARHEALTH", name: "Star Health Insurance", instrumentKey: "NSE_EQ|INE718B01017" },
  { symbol: "SUMICHEM", name: "Sumitomo Chemical", instrumentKey: "NSE_EQ|INE258G01010" },
  { symbol: "SUPREMEIND", name: "Supreme Industries", instrumentKey: "NSE_EQ|INE195A01028" },
  { symbol: "SUVENPHAR", name: "Suven Pharma", instrumentKey: "NSE_EQ|INE03QK01018" },
  { symbol: "TATAMTRDVR", name: "Tata Motors DVR", instrumentKey: "NSE_EQ|IN9155A01020" },
  { symbol: "THERMAX", name: "Thermax", instrumentKey: "NSE_EQ|INE152A01029" },
  { symbol: "TIINDIA", name: "Tube Investments", instrumentKey: "NSE_EQ|INE974X01010" },
  { symbol: "TIMKEN", name: "Timken India", instrumentKey: "NSE_EQ|INE325A01013" },
  { symbol: "TRIDENT", name: "Trident Limited", instrumentKey: "NSE_EQ|INE064C01022" },
  { symbol: "TTML", name: "Tata Teleservices", instrumentKey: "NSE_EQ|INE517B01013" },
  { symbol: "TV18BRDCST", name: "TV18 Broadcast", instrumentKey: "NSE_EQ|INE886H01027" },
  { symbol: "UNIONBANK", name: "Union Bank of India", instrumentKey: "NSE_EQ|INE692A01016" },
  { symbol: "VAIBHAVGBL", name: "Vaibhav Global", instrumentKey: "NSE_EQ|INE884A01027" },
  { symbol: "VBL", name: "Varun Beverages", instrumentKey: "NSE_EQ|INE200M01013" },
  { symbol: "WELCORP", name: "Welspun Corp", instrumentKey: "NSE_EQ|INE191B01025" },
  { symbol: "WHIRLPOOL", name: "Whirlpool India", instrumentKey: "NSE_EQ|INE716A01013" },
  { symbol: "ZFCVINDIA", name: "ZF Commercial Vehicle", instrumentKey: "NSE_EQ|INE758T01015" },
];

export function findStock(query: string): FnoStock | undefined {
  const q = query.toUpperCase().trim();
  return FNO_STOCKS.find(
    (s) => s.symbol.toUpperCase() === q || s.name.toUpperCase().includes(q)
  );
}

export function searchStocks(query: string): FnoStock[] {
  if (!query.trim()) return FNO_STOCKS.slice(0, 20);
  const q = query.toUpperCase().trim();
  return FNO_STOCKS.filter(
    (s) =>
      s.symbol.toUpperCase().includes(q) ||
      s.name.toUpperCase().includes(q)
  ).slice(0, 20);
}

export function getAllStocks(): FnoStock[] {
  return FNO_STOCKS;
}

export function getStockCount(): number {
  return FNO_STOCKS.length;
}
