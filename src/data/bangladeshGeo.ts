/**
 * @license
 * Etotuku (এখানেই / এতটুকু) — Bangladesh 8 Divisions, 64 Districts & Major Upazilas/Thanas
 */

export const BANGLADESH_GEO: Record<string, Record<string, string[]>> = {
  Dhaka: {
    Dhaka: ['Gulshan', 'Banani', 'Dhanmondi', 'Mirpur', 'Uttara', 'Mohammadpur', 'Motijheel', 'Badda', 'Bashundhara', 'Savar', 'Keraniganj', 'Dhamrai'],
    Gazipur: ['Gazipur Sadar', 'Tongi', 'Kaliakair', 'Kapasia', 'Sreepur', 'Kaliganj'],
    Narayanganj: ['Narayanganj Sadar', 'Fatullah', 'Siddhirganj', 'Rupganj', 'Sonargaon', 'Araihazar'],
    Tangail: ['Tangail Sadar', 'Mirzapur', 'Madhupur', 'Sakhipur', 'Gopalpur', 'Kalihati'],
    Kishoreganj: ['Kishoreganj Sadar', 'Bhairab', 'Bajitpur', 'Katiadi', 'Karimganj'],
    Manikganj: ['Manikganj Sadar', 'Saturia', 'Singair', 'Shivalaya', 'Ghior'],
    Munshiganj: ['Munshiganj Sadar', 'Sreenagar', 'Lohajang', 'Sirajdikhan', 'Gazaria'],
    Narsingdi: ['Narsingdi Sadar', 'Madhabdi', 'Palash', 'Raipura', 'Shibpur'],
    Faridpur: ['Faridpur Sadar', 'Bhanga', 'Boalmari', 'Madhukhali', 'Nagarkanda'],
    Gopalganj: ['Gopalganj Sadar', 'Tungipara', 'Kotalipara', 'Kashiani', 'Muksudpur'],
    Madaripur: ['Madaripur Sadar', 'Kalkini', 'Rajoir', 'Shibchar'],
    Rajbari: ['Rajbari Sadar', 'Pangsha', 'Goalanda', 'Baliakandi'],
    Shariatpur: ['Shariatpur Sadar', 'Naria', 'Zajira', 'Damudya', 'Bhedarganj']
  },
  Chattogram: {
    Chattogram: ['Nasirabad', 'Agrabad', 'GEC Circle', 'Panchlaish', 'Halishahar', 'Patenga', 'Pahartali', 'Sitakunda', 'Mirsharai', 'Hathazari', 'Patiya'],
    'Cox\'s Bazar': ['Cox\'s Bazar Sadar', 'Teknaf', 'Ukhia', 'Chakaria', 'Ramu', 'Moheshkhali'],
    Cumilla: ['Cumilla Sadar', 'Kandirpar', 'Daudkandi', 'Chauddagram', 'Laksam', 'Debidwar', 'Chandina'],
    Feni: ['Feni Sadar', 'Chhagalnaiya', 'Daganbhuiyan', 'Parshuram', 'Sonagazi'],
    Noakhali: ['Maijdee', 'Chowmuhani', 'Begumganj', 'Companiganj', 'Hatiya', 'Senbagh'],
    Brahmanbaria: ['Brahmanbaria Sadar', 'Ashuganj', 'Kasba', 'Nabinagar', 'Sarail'],
    Chandpur: ['Chandpur Sadar', 'Hajiganj', 'Matlab', 'Kachua', 'Shahrasti'],
    Lakshmipur: ['Lakshmipur Sadar', 'Raipur', 'Ramganj', 'Ramgati'],
    Rangamati: ['Rangamati Sadar', 'Kaptai', 'Baghaichhari', 'Barkal'],
    Bandarban: ['Bandarban Sadar', 'Thanchi', 'Lama', 'Ruma'],
    Khagrachhari: ['Khagrachhari Sadar', 'Dighinala', 'Panchhari', 'Ramgarh']
  },
  Rajshahi: {
    Rajshahi: ['Boalia', 'Shaheb Bazar', 'Motihar', 'Rajpara', 'Paba', 'Godagari', 'Bagha', 'Charghat'],
    Bogura: ['Bogura Sadar', 'Satmatha', 'Sherpur', 'Shibganj', 'Gabtali', 'Sariakandi', 'Dupchanchia'],
    Pabna: ['Pabna Sadar', 'Ishwardi', 'Bera', 'Santhia', 'Sujanagar', 'Chatmohar'],
    Sirajganj: ['Sirajganj Sadar', 'Shahjadpur', 'Ullapara', 'Belkuchi', 'Kazipur'],
    Naogaon: ['Naogaon Sadar', 'Mohadevpur', 'Patnitala', 'Sapahar', 'Atrai'],
    Natore: ['Natore Sadar', 'Singra', 'Baraigram', 'Lalpur', 'Bagatipara'],
    Chapainawabganj: ['Chapainawabganj Sadar', 'Shibganj', 'Gomostapur', 'Nachole'],
    Joypurhat: ['Joypurhat Sadar', 'Panchbibi', 'Kalai', 'Akkelpur']
  },
  Khulna: {
    Khulna: ['Sonadanga', 'Khalishpur', 'Daulatpur', 'Shib Bari', 'Dumuria', 'Paikgachha', 'Batiaghata'],
    Jashore: ['Jashore Sadar', 'Benapole', 'Jhikargachha', 'Monirampur', 'Abhaynagar', 'Keshabpur'],
    Satkhira: ['Satkhira Sadar', 'Shyamnagar', 'Kaliganj', 'Tala', 'Kalaroa'],
    Kushtia: ['Kushtia Sadar', 'Kumarkhali', 'Bheramara', 'Daulatpur', 'Mirpur'],
    Jhenaidah: ['Jhenaidah Sadar', 'Kaliganj', 'Shailkupa', 'Kotchandpur'],
    Bagerhat: ['Bagerhat Sadar', 'Mongla', 'Morrelganj', 'Rampal', 'Fakirhat'],
    Chuadanga: ['Chuadanga Sadar', 'Alamdanga', 'Damurhuda', 'Jibannagar'],
    Magura: ['Magura Sadar', 'Sreepur', 'Shalikha', 'Mohammadpur'],
    Meherpur: ['Meherpur Sadar', 'Gangni', 'Mujibnagar'],
    Narail: ['Narail Sadar', 'Lohagara', 'Kalia']
  },
  Sylhet: {
    Sylhet: ['Zindabazar', 'Amberkhana', 'Shahjalal Upashahar', 'Tilagor', 'Beanibazar', 'Golapganj', 'Companiganj'],
    Moulvibazar: ['Moulvibazar Sadar', 'Sreemangal', 'Kulaura', 'Kamalganj', 'Barlekha'],
    Habiganj: ['Habiganj Sadar', 'Madhabpur', 'Chunarughat', 'Nabiganj', 'Bahubal'],
    Sunamganj: ['Sunamganj Sadar', 'Chhatak', 'Jagannathpur', 'Tahirpur', 'Derai']
  },
  Rangpur: {
    Rangpur: ['Rangpur Sadar', 'Jahaj Company', 'Modern Mor', 'Mithapukur', 'Pirganj', 'Badarganj', 'Kaunia'],
    Dinajpur: ['Dinajpur Sadar', 'Birganj', 'Parbatipur', 'Phulbari', 'Setabganj', 'Hakimpur'],
    Gaibandha: ['Gaibandha Sadar', 'Gobindaganj', 'Palashbari', 'Sundarganj'],
    Kurigram: ['Kurigram Sadar', 'Nageshwari', 'Ulipur', 'Chilmari'],
    Lalmonirhat: ['Lalmonirhat Sadar', 'Patgram', 'Hatibandha', 'Kaliganj'],
    Nilphamari: ['Nilphamari Sadar', 'Saidpur', 'Jaldhaka', 'Domar'],
    Panchagarh: ['Panchagarh Sadar', 'Tetulia', 'Boda', 'Debiganj'],
    Thakurgaon: ['Thakurgaon Sadar', 'Pirganj', 'Ranisankail', 'Baliadangi']
  },
  Barishal: {
    Barishal: ['Barishal Sadar', 'Nathullabad', 'Rupatali', 'Bakerganj', 'Banaripara', 'Gournadi'],
    Patuakhali: ['Patuakhali Sadar', 'Kuakata', 'Kalapara', 'Bauphal', 'Galachipa'],
    Bhola: ['Bhola Sadar', 'Char Fasson', 'Lalmohan', 'Borhanuddin'],
    Pirojpur: ['Pirojpur Sadar', 'Mathbaria', 'Bhandaria', 'Swarupkati'],
    Barguna: ['Barguna Sadar', 'Amtali', 'Patharghata', 'Betagi'],
    Jhalokathi: ['Jhalokathi Sadar', 'Nalchity', 'Rajapur', 'Kathalia']
  },
  Mymensingh: {
    Mymensingh: ['Mymensingh Sadar', 'Charpara', 'Bhaluka', 'Trishal', 'Muktagachha', 'Gaffargaon'],
    Jamalpur: ['Jamalpur Sadar', 'Sarishabari', 'Islampur', 'Melandaha', 'Dewanganj'],
    Netrokona: ['Netrokona Sadar', 'Durgapur', 'Kendua', 'Mohanganj'],
    Sherpur: ['Sherpur Sadar', 'Nalitabari', 'Nakla', 'Sreebardi']
  }
};
