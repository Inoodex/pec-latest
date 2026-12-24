"use client";
import React, { useState, useEffect, useMemo, useRef } from "react";
import {
    X,
    CheckCircle,
    Check,
    ChevronDown,
    ChevronUp,
    Loader2,
    RefreshCw,
    Search,
} from "lucide-react";
import Image from "next/image";
import { getCountriesData } from "@/apis/getCountriesData";
import { getUniversitiesData } from "@/apis/getUniversities";
import { getCoursesData } from "@/apis/getCoursesData";
import { postInqueriesData } from "@/apis/postInqueriesData";
import { bookConsultation, getSlotByDate } from "@/apis/consultBookingApi";
import ConsultBookingModal from "@/components/consultBookingModal";

const religionOptions = [
    "Buddhism",
    "Christianity",
    "Hinduism",
    "Islam",
    "Jainism",
    "Judaism",
    "Sikhism",
    "Others",
];
const maritalStatusOptions = ["Married", "Single", "Divorced", "Widowed", "Separated"];
const educationLevelOptions = [
    "Secondary",
    "Higher Secondary",
    "Diploma",
    "Bachelor/Honors",
    "Masters",
    "PGD",
];
const examTitlesByLevel = {
    Secondary: ["SSC", "O Level", "Dakhil"],
    "Higher Secondary": ["HSC", "A Level", "Alim"],
    Diploma: ["Diploma"],
    "Bachelor/Honors": ["Bachelor/Honors"],
    Masters: ["Masters"],
    PGD: ["PGD"],
};
const concentrationOptions = ["Business Study", "Science", "Humanities", "Arts"];
const educationBoards = [
    "Dhaka",
    "Rajshahi",
    "Cumilla",
    "Jashore",
    "Chattogram",
    "Barishal",
    "Sylhet",
    "Madrasah",
    "Technical",
    "Dinajpur",
];
const createEducationEntry = () => ({
    level: "",
    examTitle: "",
    result: "",
    concentration: "",
    duration: "",
    passingYear: "",
    board: "",
    instituteName: "",
});
const createCaptchaCode = () => {
    const characters = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
    return Array.from(
        { length: 6 },
        () => characters[Math.floor(Math.random() * characters.length)],
    ).join("");
};
const getBackendId = (record) => {
    const id = Number(record?.id ?? record?._id);
    return Number.isInteger(id) && id > 0 ? id : undefined;
};
const getUniversityCountryName = (university, countries) => {
    const universityCountryId =
        university?.country_id ??
        university?.country?.id ??
        university?.country?._id;
    const universityCountryName =
        typeof university?.country === "string"
            ? university.country
            : university?.country?.name || university?.country_name;
    const matchedCountry = countries.find((country) => {
        const countryId = country?.id ?? country?._id;
        return (
            (universityCountryId != null &&
                countryId != null &&
                String(countryId) === String(universityCountryId)) ||
            (typeof universityCountryName === "string" &&
                country?.name?.toLowerCase() ===
                    universityCountryName.toLowerCase())
        );
    });
    return matchedCountry?.name || universityCountryName || "";
};
const getApiErrorMessage = (response, fallback) => {
    if (response?.errors) {
        const validationMessages = Object.values(response.errors)
            .flat()
            .filter(Boolean);
        if (validationMessages.length > 0) return validationMessages.join(" ");
    }
    return response?.message || fallback;
};
const districtOptions = [
    "Bagerhat",
    "Bandarban",
    "Barguna",
    "Barishal",
    "Bhola",
    "Bogura",
    "Brahmanbaria",
    "Chandpur",
    "Chattogram",
    "Chuadanga",
    "Cox's Bazar",
    "Cumilla",
    "Dhaka",
    "Dinajpur",
    "Faridpur",
    "Feni",
    "Gaibandha",
    "Gazipur",
    "Gopalganj",
    "Habiganj",
    "Jamalpur",
    "Jashore",
    "Jhalokati",
    "Jhenaidah",
    "Joypurhat",
    "Khagrachhari",
    "Khulna",
    "Kishoreganj",
    "Kurigram",
    "Kushtia",
    "Lakshmipur",
    "Lalmonirhat",
    "Madaripur",
    "Magura",
    "Manikganj",
    "Meherpur",
    "Moulvibazar",
    "Munshiganj",
    "Mymensingh",
    "Naogaon",
    "Narail",
    "Narayanganj",
    "Narsingdi",
    "Natore",
    "Netrokona",
    "Nilphamari",
    "Noakhali",
    "Pabna",
    "Panchagarh",
    "Patuakhali",
    "Pirojpur",
    "Rajbari",
    "Rajshahi",
    "Rangamati",
    "Rangpur",
    "Satkhira",
    "Shariatpur",
    "Sherpur",
    "Sirajganj",
    "Sunamganj",
    "Sylhet",
    "Tangail",
    "Thakurgaon",
];

const ApplicationForm = () => {
    const [formData, setFormData] = useState({
        first_name: "",
        last_name: "",
        email: "",
        phone: "",
        marital_status: "",
        religion: "",
        date_of_birth: "",
        district: "",
        address: "",
        any_refusal: "No",
        how_did_you_know: "",
        know_about_details: "",
        english_proficiency: "NO",
        proficiency_score: "",
        test_date: "",
        probable_test_date: "",
        listening_score: "",
        reading_score: "",
        writing_score: "",
        speaking_score: "",
        last_qualification: "MBA or Masters",
        last_result: "",
        preferred_university: "",
        preferred_course: "",
        preferred_country: "",
        preferred_date: "",
        preferred_time: "",
    });
    const [countries, setCountries] = useState([]);
    const [universities, setUniversities] = useState([]);
    const [selectedUniversityId, setSelectedUniversityId] = useState("");
    const [courses, setCourses] = useState([]);
    const [currentStep, setCurrentStep] = useState(1);
    const [educationEntries, setEducationEntries] = useState([createEducationEntry()]);
    const [profilePhoto, setProfilePhoto] = useState(null);
    const profilePhotoInputRef = useRef(null);
    const universityTriggerRef = useRef(null);
    const universitySearchInputRef = useRef(null);
    const universityListRef = useRef(null);
    const universityLoadMoreRef = useRef(null);
    const universityLoadMoreTimerRef = useRef(null);
    const isLoadingMoreUniversitiesRef = useRef(false);
    const [universitySearch, setUniversitySearch] = useState("");
    const [isUniversityDropdownOpen, setIsUniversityDropdownOpen] = useState(false);
    const [activeUniversityIndex, setActiveUniversityIndex] = useState(-1);
    const [visibleUniversityCount, setVisibleUniversityCount] = useState(20);
    const [isLoadingMoreUniversities, setIsLoadingMoreUniversities] =
        useState(false);
    const [captchaCode, setCaptchaCode] = useState("");
    const [captchaEntry, setCaptchaEntry] = useState("");
    const [captchaError, setCaptchaError] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [toast, setToast] = useState(null);

    // Available slots state
    const [availableSlots, setAvailableSlots] = useState([]);
    const [isLoadingSlots, setIsLoadingSlots] = useState(false);
    const [selectedSlotId, setSelectedSlotId] = useState("");

    // Booking Modal States
    const [showBookingModal, setShowBookingModal] = useState(false);
    const [isConsultationModalOpen, setIsConsultationModalOpen] = useState(false);
    const [bookingStep, setBookingStep] = useState('booking');
    const [bookingData, setBookingData] = useState({
        preferredDate: "",
        preferredTime: "",
        schedule_id: "",
    });

    const handleEducationChange = (index, field, value) => {
        setEducationEntries((entries) =>
            entries.map((entry, entryIndex) =>
                entryIndex === index
                    ? {
                          ...entry,
                          [field]: value,
                          ...(field === "level" ? { examTitle: "" } : {}),
                      }
                    : entry,
            ),
        );
    };

    const handleNextStep = () => {
        const form = document.getElementById("application-form");
        if (form && !form.reportValidity()) return;
        if (currentStep === 3 && !formData.preferred_university) {
            setToast({
                type: "error",
                message: "Please select a preferred university.",
            });
            return;
        }
        if (currentStep === 3) {
            setCaptchaCode(createCaptchaCode());
            setCaptchaEntry("");
            setCaptchaError("");
        }
        setCurrentStep((step) => Math.min(step + 1, 4));
        form?.scrollIntoView({ behavior: "smooth", block: "start" });
    };

    const handlePreviousStep = () => {
        setCurrentStep((step) => Math.max(step - 1, 1));
        document
            .getElementById("application-form")
            ?.scrollIntoView({ behavior: "smooth", block: "start" });
    };

    const universityOptions = useMemo(() => {
        const options = [
            { key: "help_me", value: "help_me", label: "Help Me To Decide" },
            ...universities
                .filter((university) => typeof university.name === "string")
                .map((university, index) => ({
                    key: String(
                        getBackendId(university) ??
                            university.id ??
                            university._id ??
                            `${university.name}-${index}`,
                    ),
                    value: university.name,
                    label: university.name,
                    countryName: getUniversityCountryName(university, countries),
                    university,
                })),
        ];
        const query = universitySearch.trim().toLowerCase();
        return options.filter((option) =>
            `${option.label} ${option.countryName || ""}`
                .toLowerCase()
                .includes(query),
        );
    }, [universities, countries, universitySearch]);
    const visibleUniversityOptions = useMemo(
        () => universityOptions.slice(0, visibleUniversityCount),
        [universityOptions, visibleUniversityCount],
    );

    const cancelUniversityLoad = () => {
        if (universityLoadMoreTimerRef.current !== null) {
            window.clearTimeout(universityLoadMoreTimerRef.current);
            universityLoadMoreTimerRef.current = null;
        }
        isLoadingMoreUniversitiesRef.current = false;
        setIsLoadingMoreUniversities(false);
    };

    const selectUniversity = (option) => {
        cancelUniversityLoad();
        const university = option.university;
        const countryName = university
            ? getUniversityCountryName(university, countries)
            : "";
        setSelectedUniversityId(
            university ? String(getBackendId(university) || "") : "",
        );
        setFormData((current) => ({
            ...current,
            preferred_university: option.value,
            preferred_country: countryName || current.preferred_country,
            preferred_course: "",
        }));
        setUniversitySearch("");
        setIsUniversityDropdownOpen(false);
        setActiveUniversityIndex(0);
        universityTriggerRef.current?.focus();
    };

    useEffect(() => {
        if (isUniversityDropdownOpen) {
            universitySearchInputRef.current?.focus();
        }
    }, [isUniversityDropdownOpen]);

    useEffect(() => {
        if (!isUniversityDropdownOpen || activeUniversityIndex < 0) return;
        document
            .getElementById(`preferred-university-option-${activeUniversityIndex}`)
            ?.scrollIntoView({ block: "nearest" });
    }, [activeUniversityIndex, isUniversityDropdownOpen, universityOptions]);

    useEffect(() => {
        if (
            !isUniversityDropdownOpen ||
            visibleUniversityCount >= universityOptions.length ||
            !universityListRef.current ||
            !universityLoadMoreRef.current ||
            typeof IntersectionObserver === "undefined"
        ) {
            return;
        }

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (
                    !entry.isIntersecting ||
                    isLoadingMoreUniversitiesRef.current
                ) {
                    return;
                }

                isLoadingMoreUniversitiesRef.current = true;
                setIsLoadingMoreUniversities(true);
                universityLoadMoreTimerRef.current = window.setTimeout(() => {
                    setVisibleUniversityCount((count) =>
                        Math.min(count + 20, universityOptions.length),
                    );
                    setIsLoadingMoreUniversities(false);
                    universityLoadMoreTimerRef.current = null;
                    isLoadingMoreUniversitiesRef.current = false;
                }, 250);
            },
            { root: universityListRef.current, rootMargin: "0px 0px 48px 0px" },
        );
        observer.observe(universityLoadMoreRef.current);
        return () => observer.disconnect();
    }, [isUniversityDropdownOpen, universityOptions.length, visibleUniversityCount]);

    useEffect(
        () => () => {
            if (universityLoadMoreTimerRef.current !== null) {
                window.clearTimeout(universityLoadMoreTimerRef.current);
            }
        },
        [],
    );

    // 2. Dynamic Cascading: Map available courses based on selected university
    const availableCourses = useMemo(() => {
        if (!formData.preferred_university) return [];
        const preferredUni = formData.preferred_university.toLowerCase();

        const selectedUniObj =
            universities.find(
                (university) =>
                    selectedUniversityId &&
                    String(getBackendId(university)) === selectedUniversityId,
            ) ||
            universities.find(
                (university) =>
                    university.name?.toLowerCase() === preferredUni,
            );
        const selectedUniId = selectedUniObj?.id || selectedUniObj?._id;

        const cmsCourses = courses
            .filter((course) => {
                const courseUniversityId =
                    course.university_id ??
                    course.university?.id ??
                    course.university?._id;
                if (
                    selectedUniId &&
                    courseUniversityId != null
                ) {
                    return String(courseUniversityId) === String(selectedUniId);
                }
                const courseUni = course.university?.name ||
                    course.university_name ||
                    course.university;
                return (
                    typeof courseUni === "string" &&
                    courseUni.toLowerCase() === preferredUni
                );
            })
            .map((course) => course.name || course.title);

        if (cmsCourses.length > 0) {
            return cmsCourses;
        }

        return [
            "Help Me To Decide",
            "Data Science",
            "Artificial Intelligence",
            "Cybersecurity",
            "Software Engineering",
            "Cloud Computing",
            "Automation and Robotics",
            "Renewable Energy Engineering",
            "Mechatronics",
            "Industrial Engineering",
            "Electrical Power Engineering",
            "Financial Technology (FinTech)",
            "Economics",
            "Investment Management",
            "Risk Management",
            "Banking and Finance",
            "Business Analytics",
            "Supply Chain Management",
            "Industrial Engineering & Management",
            "Renewable Energy Management",
            "Technology Management",
            "Public Health",
            "Health Informatics",
            "Healthcare Management",
            "Epidemiology",
            "Biostatistics",
        ];
    }, [
        formData.preferred_university,
        selectedUniversityId,
        universities,
        courses,
    ]);

    // Fetch slots automatically when date changes
    useEffect(() => {
        const fetchSlots = async () => {
            if (!formData.preferred_date) {
                setAvailableSlots([]);
                setSelectedSlotId("");
                setFormData(prev => ({ ...prev, preferred_time: "" }));
                return;
            }

            setIsLoadingSlots(true);
            
            try {
                const response = await getSlotByDate(formData.preferred_date);
                
                let slots = [];
                
                if (response) {
                    if (response.data && Array.isArray(response.data)) {
                        slots = response.data;
                    } else if (response.slots && Array.isArray(response.slots)) {
                        slots = response.slots;
                    } else if (Array.isArray(response)) {
                        slots = response;
                    } else if (response.result && Array.isArray(response.result)) {
                        slots = response.result;
                    } else if (response.items && Array.isArray(response.items)) {
                        slots = response.items;
                    } else if (response.available_slots && Array.isArray(response.available_slots)) {
                        slots = response.available_slots;
                    } else if (typeof response === 'object') {
                        const keys = Object.keys(response);
                        for (const key of keys) {
                            if (Array.isArray(response[key]) && response[key].length > 0) {
                                slots = response[key];
                                break;
                            }
                        }
                    }
                }
                
                if (slots.length === 0) {
                    setAvailableSlots([]);
                    setSelectedSlotId("");
                    setFormData(prev => ({ ...prev, preferred_time: "" }));
                } else {
                    const validSlots = slots.filter(slot => {
                        const hasId = slot.id || slot._id;
                        const hasTime = slot.start_time || slot.startTime || slot.time || slot.slot_time;
                        return hasId && hasTime;
                    });
                    
                    if (validSlots.length === 0) {
                        setAvailableSlots([]);
                        setSelectedSlotId("");
                        setFormData(prev => ({ ...prev, preferred_time: "" }));
                    } else {
                        setAvailableSlots(validSlots);
                        const firstSlot = validSlots[0];
                        const slotId = firstSlot.id || firstSlot._id;
                        const startTime = firstSlot.start_time || firstSlot.startTime || firstSlot.time || firstSlot.slot_time;
                        const endTime = firstSlot.end_time || firstSlot.endTime;
                        const timeDisplay = endTime ? `${startTime} - ${endTime}` : startTime;
                        
                        setSelectedSlotId(slotId);
                        setFormData(prev => ({ ...prev, preferred_time: timeDisplay }));
                    }
                }
                
            } catch (error) {
                console.error("❌ Error fetching slots:", error);
                setAvailableSlots([]);
                setSelectedSlotId("");
                setFormData(prev => ({ ...prev, preferred_time: "" }));
            } finally {
                setIsLoadingSlots(false);
            }
        };

        fetchSlots();
    }, [formData.preferred_date]);

    useEffect(() => {
        if (toast) {
            const timer = setTimeout(() => {
                setToast(null);
            }, 5000);
            return () => clearTimeout(timer);
        }
    }, [toast]);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const countriesRes = await getCountriesData(
                    "countries?per_page=1000",
                );
                const countryList = Array.isArray(countriesRes)
                    ? countriesRes
                    : countriesRes?.data?.data ||
                      countriesRes?.data ||
                      countriesRes?.countries ||
                      [];
                setCountries(countryList);

                const universitiesRes = await getUniversitiesData(
                    "universities?per_page=1000",
                );
                const uniList = Array.isArray(universitiesRes)
                    ? universitiesRes
                    : universitiesRes?.data?.data ||
                      universitiesRes?.data ||
                      universitiesRes?.universities ||
                      [];
                setUniversities(uniList);

                const coursesRes = await getCoursesData(
                    "courses?per_page=5000",
                );
                const courseList = Array.isArray(coursesRes)
                    ? coursesRes
                    : coursesRes?.data?.data ||
                      coursesRes?.data ||
                      coursesRes?.courses ||
                      [];
                setCourses(courseList);
            } catch (error) {
                console.error(
                    "Error loading dynamically cascaded data:",
                    error,
                );
            }
        };
        fetchData();
    }, []);

    // Handle slot selection from dropdown
    const handleSlotSelect = (e) => {
        const selectedValue = e.target.value;
        
        if (!selectedValue) {
            setSelectedSlotId("");
            setFormData(prev => ({ ...prev, preferred_time: "" }));
            return;
        }
        
        const selectedSlot = availableSlots.find(slot => {
            const slotId = slot.id || slot._id;
            return String(slotId) === String(selectedValue);
        });
        
        if (selectedSlot) {
            const slotId = selectedSlot.id || selectedSlot._id;
            const startTime = selectedSlot.start_time || selectedSlot.startTime || selectedSlot.time || selectedSlot.slot_time;
            const endTime = selectedSlot.end_time || selectedSlot.endTime;
            const timeDisplay = endTime ? `${startTime} - ${endTime}` : startTime;
            
            setSelectedSlotId(slotId);
            setFormData(prev => ({ ...prev, preferred_time: timeDisplay }));
        }
    };

    // Handle main form submission - Opens booking modal
    const handleFormSubmit = async (e) => {
        e.preventDefault();

        if (!formData.preferred_university) {
            setToast({
                type: "error",
                message: "Please select a preferred university.",
            });
            return;
        }

        if (!captchaCode || captchaEntry.trim().toUpperCase() !== captchaCode) {
            setCaptchaError("Please enter the verification code correctly.");
            return;
        }

        setCaptchaError("");
        
        if (!formData.first_name || !formData.email || !formData.phone) {
            setToast({
                type: "error",
                message: "Please fill in all required fields.",
            });
            return;
        }

        if (!formData.preferred_date) {
            setToast({
                type: "error",
                message: "Please select a preferred date.",
            });
            return;
        }

        if (!formData.preferred_time) {
            setToast({
                type: "error",
                message: "Please select a time slot.",
            });
            return;
        }

        setIsSubmitting(true);
        await new Promise(resolve => setTimeout(resolve, 500));
        
        setShowBookingModal(true);
        setBookingStep('booking');
        setBookingData({
            preferredDate: formData.preferred_date,
            preferredTime: formData.preferred_time,
            schedule_id: selectedSlotId,
        });
        
        setIsSubmitting(false);
    };

    // Handle final submission - both APIs
    const handleFinalSubmit = async (e) => {
        e.preventDefault();
        if (!formData.preferred_university) {
            setToast({
                type: "error",
                message: "Please select a preferred university.",
            });
            return;
        }
        setIsSubmitting(true);
        setToast(null);

        try {
            const selectedCountry = countries.find(
                (country) =>
                    country.name?.toLowerCase() ===
                    formData.preferred_country.toLowerCase(),
            );
            const selectedUniversity =
                universities.find(
                    (university) =>
                        selectedUniversityId &&
                        String(getBackendId(university)) ===
                            selectedUniversityId,
                ) ||
                universities.find(
                    (university) =>
                        university.name?.toLowerCase() ===
                            formData.preferred_university.toLowerCase() &&
                        getUniversityCountryName(university, countries) ===
                            formData.preferred_country,
                );
            const countryId = getBackendId(selectedCountry);
            const universityId = getBackendId(selectedUniversity);
            const additionalInfo = {
                marital_status: formData.marital_status,
                religion: formData.religion,
                date_of_birth: formData.date_of_birth,
                district: formData.district,
                address: formData.address,
                any_refusal: formData.any_refusal,
                how_did_you_know: formData.how_did_you_know,
                know_about_details: formData.know_about_details,
                ielts_proficiency: formData.english_proficiency,
                ielts_score: formData.proficiency_score,
                english_test_date: formData.test_date,
                probable_test_date: formData.probable_test_date,
                listening_score: formData.listening_score,
                reading_score: formData.reading_score,
                writing_score: formData.writing_score,
                speaking_score: formData.speaking_score,
                last_education:
                    educationEntries[0]?.level || formData.last_qualification,
                cgpa: educationEntries[0]?.result || formData.last_result,
                education_history: educationEntries,
                preferred_country:
                    formData.preferred_country === "help_me"
                        ? "Help Me To Decide"
                        : formData.preferred_country,
                preferred_university:
                    formData.preferred_university === "help_me"
                        ? "Help Me To Decide"
                        : formData.preferred_university,
                preferred_course: formData.preferred_course,
                preferred_date: formData.preferred_date,
                preferred_time: formData.preferred_time,
                message: "",
            };
            if (formData.preferred_country !== "help_me" && countryId) {
                additionalInfo.country_id = countryId;
            }
            if (formData.preferred_university !== "help_me" && universityId) {
                additionalInfo.university_id = universityId;
            }

            const inquiryPayload = new FormData();
            inquiryPayload.append("first_name", formData.first_name);
            inquiryPayload.append("last_name", formData.last_name || "");
            inquiryPayload.append("email", formData.email);
            inquiryPayload.append("phone", formData.phone);
            inquiryPayload.append("type", "university_apply");
            inquiryPayload.append("additional_info", JSON.stringify(additionalInfo));
            if (profilePhoto) {
                inquiryPayload.append("additional_info_file", profilePhoto);
            }

            const inquiryResponse = await postInqueriesData("inquiry", inquiryPayload);
            if (
                inquiryResponse?.success === false ||
                inquiryResponse?.errors
            ) {
                throw new Error(
                    getApiErrorMessage(
                        inquiryResponse,
                        "Could not submit the inquiry.",
                    ),
                );
            }

            const bookingPayload = {
                name: `${formData.first_name} ${formData.last_name}`.trim(),
                email: formData.email,
                phone: formData.phone,
                schedule_id: selectedSlotId,
                meeting_type: "online",
                student_notes: "University Application",
            };

            const bookingResponse = await bookConsultation(bookingPayload);
            if (
                bookingResponse?.success === false ||
                bookingResponse?.errors ||
                bookingResponse?.message === "This slot is already booked."
            ) {
                throw new Error(
                    getApiErrorMessage(
                        bookingResponse,
                        "Could not book the selected consultation slot.",
                    ),
                );
            }

            const inquirySuccess = inquiryResponse &&
                (inquiryResponse.success ||
                    inquiryResponse.status === "success" ||
                    inquiryResponse.id ||
                    inquiryResponse.data);

            const bookingSuccess = bookingResponse &&
                (bookingResponse.success ||
                    bookingResponse.status === "success" ||
                    bookingResponse.id ||
                    bookingResponse.data);

            if (inquirySuccess && bookingSuccess) {
                setBookingStep('success');
                // No toast message - only show in modal

                setTimeout(() => {
                    setFormData({
                        first_name: "",
                        last_name: "",
                        email: "",
                        phone: "",
                        marital_status: "",
                        religion: "",
                        date_of_birth: "",
                        district: "",
                        address: "",
                        any_refusal: "No",
                        how_did_you_know: "",
                        know_about_details: "",
                        english_proficiency: "NO",
                        proficiency_score: "",
                        test_date: "",
                        probable_test_date: "",
                        listening_score: "",
                        reading_score: "",
                        writing_score: "",
                        speaking_score: "",
                        last_qualification: "MBA or Masters",
                        last_result: "",
                        preferred_university: "",
                        preferred_course: "",
                        preferred_country: "",
                        preferred_date: "",
                        preferred_time: "",
                    });
                    setEducationEntries([createEducationEntry()]);
                    setSelectedUniversityId("");
                    setProfilePhoto(null);
                    if (profilePhotoInputRef.current) {
                        profilePhotoInputRef.current.value = "";
                    }
                    setCurrentStep(1);
                    setAvailableSlots([]);
                    setSelectedSlotId("");
                }, 2000);
            } else {
                throw new Error("One or both submissions failed");
            }
        } catch (error) {
            console.error("❌ Submission error:", error);
            setToast({
                type: "error",
                message: error.message || "Failed to complete submission. Please try again.",
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    const closeModal = () => {
        setShowBookingModal(false);
        setBookingStep('booking');
        setBookingData({
            preferredDate: "",
            preferredTime: "",
            schedule_id: "",
        });
        // Reset form after modal close if success
        if (bookingStep === 'success') {
            setFormData({
                first_name: "",
                last_name: "",
                email: "",
                phone: "",
                marital_status: "",
                religion: "",
                date_of_birth: "",
                district: "",
                address: "",
                any_refusal: "No",
                how_did_you_know: "",
                know_about_details: "",
                english_proficiency: "NO",
                proficiency_score: "",
                test_date: "",
                probable_test_date: "",
                listening_score: "",
                reading_score: "",
                writing_score: "",
                speaking_score: "",
                last_qualification: "MBA or Masters",
                last_result: "",
                preferred_university: "",
                preferred_course: "",
                preferred_country: "",
                preferred_date: "",
                preferred_time: "",
            });
            setEducationEntries([createEducationEntry()]);
            setSelectedUniversityId("");
            setProfilePhoto(null);
            if (profilePhotoInputRef.current) {
                profilePhotoInputRef.current.value = "";
            }
            setCurrentStep(1);
            setAvailableSlots([]);
            setSelectedSlotId("");
            setBookingStep('booking');
        }
    };

    return (
        <div className="relative overflow-hidden bg-[#edf2fb] px-4 py-14 md:px-8 md:py-20">
            <div className="pointer-events-none absolute -left-24 top-20 h-72 w-72 rounded-full bg-brand-primary/5 blur-3xl" />
            <div className="pointer-events-none absolute -right-20 bottom-10 h-96 w-96 rounded-full bg-brand-accent/5 blur-3xl" />

            <section
                aria-label="Free profile evaluation"
                className="relative -mx-4 mb-8 overflow-hidden bg-[#081c38] md:-mx-8"
            >
                <div className="relative mx-auto grid min-h-[500px] max-w-7xl items-center gap-8 px-5 py-12 md:px-8 md:py-16 lg:grid-cols-[1fr_1fr] lg:px-10 lg:py-20">
                    <div className="relative z-10 text-center lg:text-left">
                        <p className="mb-4 text-sm font-bold uppercase tracking-[0.22em] text-white/70">
                            Free profile evaluation
                        </p>
                        <h1 className="text-3xl font-bold leading-tight text-white md:text-5xl lg:text-[52px]">
                            Get a free profile evaluation for a study abroad journey today!
                        </h1>
                        <p className="mx-auto mt-5 max-w-xl text-base leading-7 text-white/80 md:text-lg lg:mx-0">
                            Fill out the following form to apply for study abroad
                            scholarships. Applications are accepted based on merit.
                        </p>
                    </div>

                    <div className="profile-illustration-motion relative mx-auto w-full max-w-[620px] lg:max-w-none">
                        <Image
                            src="/images/profile-evaluation-illustration.png"
                            alt="Student completing a free study abroad profile evaluation"
                            width={1000}
                            height={1000}
                            priority
                            sizes="(max-width: 1024px) 100vw, 50vw"
                            className="h-auto w-full object-contain"
                        />
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute bottom-[35%] left-[18%] z-10 h-20 w-12"
                        >
                            <span className="tea-steam tea-steam-one" />
                            <span className="tea-steam tea-steam-two" />
                            <span className="tea-steam tea-steam-three" />
                        </div>
                    </div>
                </div>
            </section>

            <style jsx>{`
                .profile-illustration-motion {
                    animation: profile-card-float 4.8s ease-in-out infinite;
                    transform-origin: center;
                }
                @keyframes profile-card-float {
                    0%,
                    100% {
                        transform: translateY(0) rotate(0deg);
                    }
                    50% {
                        transform: translateY(-10px) rotate(0.35deg);
                    }
                }
                .tea-steam {
                    position: absolute;
                    bottom: 0;
                    width: 5px;
                    height: 34px;
                    border-left: 3px solid rgba(255, 255, 255, 0.88);
                    border-radius: 50%;
                    opacity: 0;
                    filter: drop-shadow(0 0 2px rgba(255, 255, 255, 0.55));
                    animation: tea-steam-rise 2.4s ease-in-out infinite;
                }
                .tea-steam-one {
                    left: 10px;
                    animation-delay: 0s;
                }
                .tea-steam-two {
                    left: 22px;
                    animation-delay: 0.8s;
                }
                .tea-steam-three {
                    left: 34px;
                    animation-delay: 1.6s;
                }
                @keyframes tea-steam-rise {
                    0% {
                        opacity: 0;
                        transform: translateY(12px) translateX(0) scale(0.8);
                    }
                    35% {
                        opacity: 0.8;
                    }
                    100% {
                        opacity: 0;
                        transform: translateY(-42px) translateX(8px) scale(1.25);
                    }
                }
                @media (prefers-reduced-motion: reduce) {
                    .profile-illustration-motion,
                    .tea-steam {
                        animation: none;
                    }
                }
            `}</style>

            <div className="relative mx-auto grid max-w-7xl overflow-hidden rounded-[28px] border border-white/80 bg-white shadow-[0_24px_70px_rgba(37,52,94,0.12)] lg:grid-cols-[0.8fr_1.2fr]">
                <div className="relative min-h-[360px] overflow-hidden rounded-2xl bg-[#174b80] lg:min-h-full">
                    <Image
                        src="/images/apply-form-country-choice.png"
                        alt="Students completing a study abroad application"
                        fill
                        priority
                        sizes="(max-width: 1024px) 100vw, 38vw"
                        className="rounded-2xl object-contain"
                    />
                </div>

                <div className="bg-white">
                    <div className="border-b border-slate-100 px-5 py-4 md:px-8">
                        <div className="mb-4 flex items-center justify-between">
                            <div>
                                <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-primary/60">Registration</p>
                                <h2 className="mt-1 text-xl font-bold text-[#25345e] md:text-2xl">Submit your application</h2>
                            </div>
                        </div>
                        <div className="relative grid grid-cols-4">
                            <div aria-hidden="true" className="absolute left-[12.5%] right-[12.5%] top-3.5 h-0.5 bg-brand-muted">
                                <div
                                    className="h-full rounded-full bg-brand-primary transition-all duration-300"
                                    style={{ width: `${((currentStep - 1) / 3) * 100}%` }}
                                />
                            </div>
                            {[1, 2, 3, 4].map((step) => (
                                <div key={step} className="relative z-10 flex flex-col items-center gap-1">
                                    <div className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold transition-colors ${step <= currentStep ? "bg-brand-primary text-brand-contrast" : "bg-brand-secondary text-brand-primary"}`}>
                                        {step}
                                    </div>
                                    <span className={`text-xs font-bold ${step === currentStep ? "text-brand-primary" : "text-foreground"}`}>
                                        Step {step}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="px-5 py-4 md:px-8 md:py-5">
                        <form
                            id="application-form"
                            className="space-y-3 font-sans font-normal [&_button]:font-normal [&_input]:cursor-pointer [&_input]:font-normal [&_label]:font-normal [&_option]:font-normal [&_select]:cursor-pointer [&_select]:font-normal [&_textarea]:font-normal"
                            onSubmit={handleFormSubmit}
                        >
                            {currentStep === 1 && (
                                <>
                            <h3 className="text-lg font-bold text-[#25345e]">General Information</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                <div className="space-y-2">
                                    <label className="text-lg font-semibold text-black flex items-center gap-2">
                                        First Name{" "}
                                        <span className="text-red-500">*</span>
                                    </label>
                                    <div className="relative">
                                        <input
                                            type="text"
                                            placeholder="First Name"
                                            value={formData.first_name}
                                            onChange={(e) =>
                                                setFormData({
                                                    ...formData,
                                                    first_name: e.target.value,
                                                })
                                            }
                                            className="px-4 w-full h-12 outline-none ring ring-brand-primary/50 bg-gray-100 rounded-lg"
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-lg font-semibold text-black flex items-center gap-2">
                                        Last Name
                                    </label>
                                    <div className="relative">
                                        <input
                                            type="text"
                                            placeholder="Last Name"
                                            value={formData.last_name}
                                            onChange={(e) =>
                                                setFormData({
                                                    ...formData,
                                                    last_name: e.target.value,
                                                })
                                            }
                                            className="px-4 h-12 w-full outline-none ring ring-brand-primary/50 bg-gray-100 rounded-lg"
                                            required
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                <div className="space-y-2">
                                    <label className="text-lg font-semibold text-black flex items-center gap-2">
                                        Email{" "}
                                        <span className="text-red-500">*</span>
                                    </label>
                                    <div className="relative">
                                        <input
                                            type="email"
                                            placeholder="Email Address"
                                            value={formData.email}
                                            onChange={(e) =>
                                                setFormData({
                                                    ...formData,
                                                    email: e.target.value,
                                                })
                                            }
                                            className="px-4 w-full h-12 outline-none ring ring-brand-primary/50 bg-gray-100 rounded-lg"
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-lg font-semibold text-black flex items-center gap-2">
                                        Contact Number{" "}
                                        <span className="text-red-500">*</span>
                                    </label>
                                    <div className="relative">
                                        <input
                                            type="tel"
                                            placeholder="Mobile Number"
                                            value={formData.phone}
                                            onChange={(e) =>
                                                setFormData({
                                                    ...formData,
                                                    phone: e.target.value,
                                                })
                                            }
                                            className="px-4 w-full h-12 outline-none ring ring-brand-primary/50 bg-gray-100 rounded-lg"
                                            required
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                                <div className="space-y-1.5">
                                    <label htmlFor="marital-status" className="text-lg font-semibold text-black">
                                        Marital Status
                                    </label>
                                    <select
                                        id="marital-status"
                                        value={formData.marital_status}
                                        onChange={(e) =>
                                            setFormData({ ...formData, marital_status: e.target.value })
                                        }
                                        className="h-12 w-full rounded-lg bg-gray-100 px-4 outline-none ring ring-brand-primary/50"
                                    >
                                        <option value="">-- Choose --</option>
                                        {maritalStatusOptions.map((status) => (
                                            <option key={status} value={status}>{status}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="space-y-1.5">
                                    <label htmlFor="date-of-birth" className="text-lg font-semibold text-black">
                                        Date of Birth
                                    </label>
                                    <input
                                        id="date-of-birth"
                                        type="date"
                                        value={formData.date_of_birth}
                                        onChange={(e) =>
                                            setFormData({ ...formData, date_of_birth: e.target.value })
                                        }
                                        max={new Date().toISOString().split("T")[0]}
                                        className="h-12 w-full rounded-lg bg-gray-100 px-4 outline-none ring ring-brand-primary/50"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                                <div className="space-y-1.5">
                                    <label htmlFor="religion" className="text-lg font-semibold text-black">
                                        Religion
                                    </label>
                                    <select
                                        id="religion"
                                        name="religion"
                                        value={formData.religion}
                                        onChange={(e) =>
                                            setFormData({
                                                ...formData,
                                                religion: e.target.value,
                                            })
                                        }
                                        className="px-4 w-full h-12 outline-none ring ring-brand-primary/50 bg-gray-100 rounded-lg cursor-pointer transition-shadow focus:ring-2 focus:ring-brand-primary/50"
                                    >
                                        <option value="">Select One</option>
                                        {religionOptions.map((religion) => (
                                            <option key={religion} value={religion}>
                                                {religion}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="space-y-1.5">
                                    <label htmlFor="district" className="text-lg font-semibold text-black">
                                        District
                                    </label>
                                    <select
                                        id="district"
                                        name="district"
                                        value={formData.district}
                                        onChange={(e) =>
                                            setFormData({
                                                ...formData,
                                                district: e.target.value,
                                            })
                                        }
                                        className="px-4 w-full h-12 outline-none ring ring-brand-primary/50 bg-gray-100 rounded-lg cursor-pointer transition-shadow focus:ring-2 focus:ring-brand-primary/50"
                                    >
                                        <option value="">-- Choose --</option>
                                        {districtOptions.map((district) => (
                                            <option key={district} value={district}>
                                                {district}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="space-y-1.5">
                                    <label htmlFor="address" className="text-lg font-semibold text-black">
                                        Address
                                    </label>
                                    <div className="relative">
                                        <input
                                            id="address"
                                            name="address"
                                            type="text"
                                            placeholder="City, State"
                                            value={formData.address}
                                            onChange={(e) =>
                                                setFormData({
                                                    ...formData,
                                                    address: e.target.value,
                                                })
                                            }
                                            className="px-4 w-full h-12 outline-none ring ring-brand-primary/50 bg-gray-100 rounded-lg transition-shadow focus:ring-2 focus:ring-brand-primary/50"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-1.5">
                                    <label htmlFor="preferred-country" className="text-lg font-semibold text-black">
                                        Preferred Country
                                    </label>
                                    <div className="relative">
                                        <select
                                            id="preferred-country"
                                            value={formData.preferred_country}
                                            onChange={(e) => {
                                                setFormData({
                                                    ...formData,
                                                    preferred_country: e.target.value,
                                                    preferred_university: "",
                                                    preferred_course: "",
                                                });
                                                setSelectedUniversityId("");
                                            }}
                                            className="h-12 w-full rounded-lg bg-gray-100 px-4 outline-none ring ring-brand-primary/50"
                                            required
                                        >
                                            <option value="">-- Choose --</option>
                                            <option value="help_me">Help Me To Decide</option>
                                            {countries.map((country) => (
                                                <option key={country.id || country.name} value={country.name}>
                                                    {country.name}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                <div className="space-y-1.5">
                                    <label htmlFor="any-refusal" className="text-lg font-semibold text-black">
                                        Any Refusal
                                    </label>
                                    <div className="relative">
                                        <select
                                            id="any-refusal"
                                            name="any_refusal"
                                            value={formData.any_refusal}
                                            onChange={(e) =>
                                                setFormData({
                                                    ...formData,
                                                    any_refusal: e.target.value,
                                                })
                                            }
                                            className="px-4 w-full h-12 outline-none ring ring-brand-primary/50 bg-gray-100 rounded-lg cursor-pointer transition-shadow focus:ring-2 focus:ring-brand-primary/50"
                                        >
                                            <option value="No">No</option>
                                            <option value="Yes">Yes</option>
                                        </select>
                                    </div>
                                </div>
                                <div className="space-y-1.5">
                                    <label htmlFor="how-did-you-know" className="text-lg font-semibold text-black">
                                        How did you know about us?
                                    </label>
                                    <select
                                        id="how-did-you-know"
                                        value={formData.how_did_you_know}
                                        onChange={(e) =>
                                            setFormData({ ...formData, how_did_you_know: e.target.value })
                                        }
                                        className="h-12 w-full rounded-lg bg-gray-100 px-4 outline-none ring ring-brand-primary/50"
                                    >
                                        <option value="">-- Choose --</option>
                                        {["Facebook", "Newspaper", "Friend", "Instagram", "Email", "Education Event"].map((source) => (
                                            <option key={source} value={source}>{source}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="space-y-1.5 md:col-span-2">
                                    <label htmlFor="know-about-details" className="text-lg font-semibold text-black">
                                        Know About Details
                                    </label>
                                    <div className="relative">
                                        <input
                                            id="know-about-details"
                                            name="know_about_details"
                                            type="text"
                                            placeholder="Know About Details"
                                            value={formData.know_about_details}
                                            onChange={(e) =>
                                                setFormData({
                                                    ...formData,
                                                    know_about_details: e.target.value,
                                                })
                                            }
                                            className="px-4 w-full h-12 outline-none ring ring-brand-primary/50 bg-gray-100 rounded-lg transition-shadow focus:ring-2 focus:ring-brand-primary/50"
                                        />
                                    </div>
                                </div>
                            </div>
                                </>
                            )}
                            {currentStep === 2 && (
                                <>
                            <h3 className="text-lg font-bold text-[#25345e]">English Language Test</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                <div className="flex flex-col justify-between gap-2">
                                    <label htmlFor="proficiency" className="text-lg font-semibold text-black">
                                        English language
                                    </label>
                                    <div className="flex gap-6">
                                        <select
                                            name="proficiency"
                                            id="proficiency"
                                            value={formData.english_proficiency}
                                            onChange={(e) =>
                                                setFormData({
                                                    ...formData,
                                                    english_proficiency:
                                                        e.target.value,
                                                })
                                            }
                                            className="px-4 w-full py-2 outline-none ring ring-brand-primary/50 bg-gray-100 rounded-lg appearance-none cursor-pointer"
                                        >
                                            <option value="" disabled>
                                                Select Proficiency
                                            </option>
                                            <option value="NO">No English test yet</option>
                                            <option value="IELTS">IELTS</option>
                                            <option value="PTE">PTE</option>
                                            <option value="TOEFL">TOEFL</option>
                                            <option value="GRE">GRE</option>
                                            <option value="WAEC">WAEC</option>
                                            <option value="NECO">NECO</option>
                                            <option value="Duolingo">
                                                Duolingo
                                            </option>
                                            <option value="OIETC">OIETC</option>
                                            <option value="MOI">MOI</option>
                                            <option value="Others">
                                                Others
                                            </option>
                                        </select>
                                    </div>
                                </div>
                                <div className="flex flex-col justify-between gap-2">
                                    <p className="text-lg font-semibold text-black">
                                        English proficiency score?
                                    </p>
                                    <div className="relative">
                                        <input
                                            type="text"
                                            placeholder="Score"
                                            value={formData.proficiency_score}
                                            onChange={(e) =>
                                                setFormData({
                                                    ...formData,
                                                    proficiency_score:
                                                        e.target.value,
                                                })
                                            }
                                            className="px-4 w-full h-12 outline-none ring ring-brand-primary/50 bg-gray-100 rounded-lg"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                                {[
                                    ["test_date", "Test date", "date"],
                                    ["probable_test_date", "Date in Problem (If not then)", "date"],
                                    ["listening_score", "Listening", "text"],
                                    ["reading_score", "Reading", "text"],
                                    ["writing_score", "Writing", "text"],
                                    ["speaking_score", "Speaking", "text"],
                                ].map(([field, label, type]) => (
                                    <div key={field} className="space-y-1.5">
                                        <label htmlFor={field} className="text-lg font-semibold text-black">
                                            {label}
                                        </label>
                                        <input
                                            id={field}
                                            type={type}
                                            value={formData[field]}
                                            onChange={(e) =>
                                                setFormData({ ...formData, [field]: e.target.value })
                                            }
                                            className="h-12 w-full rounded-lg bg-gray-100 px-4 outline-none ring ring-brand-primary/50"
                                        />
                                    </div>
                                ))}
                            </div>
                                </>
                            )}
                            {currentStep === 3 && (
                                <>
                            <h3 className="text-lg font-bold text-[#25345e]">Academic Qualification</h3>
                            <div className="space-y-5">
                                {educationEntries.map((entry, index) => (
                                    <section key={index} className="rounded-xl border border-slate-200 p-3 md:p-4">
                                        <h4 className="mb-3 font-semibold text-[#25345e]">
                                            Academic {String(index + 1).padStart(2, "0")}
                                        </h4>
                                        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                                            <div className="space-y-1.5">
                                                <label className="text-sm font-semibold text-black">Level of Education</label>
                                                <select
                                                    value={entry.level}
                                                    onChange={(e) => handleEducationChange(index, "level", e.target.value)}
                                                    className="h-12 w-full rounded-lg bg-gray-100 px-4 outline-none ring ring-brand-primary/50"
                                                >
                                                    <option value="">-- Choose --</option>
                                                    {educationLevelOptions.map((level) => (
                                                        <option key={level} value={level}>{level}</option>
                                                    ))}
                                                </select>
                                            </div>
                                            <div className="space-y-1.5">
                                                <label className="text-sm font-semibold text-black">Exam/Degree Title</label>
                                                <select
                                                    value={entry.examTitle}
                                                    onChange={(e) => handleEducationChange(index, "examTitle", e.target.value)}
                                                    disabled={!entry.level}
                                                    className="h-12 w-full rounded-lg bg-gray-100 px-4 outline-none ring ring-brand-primary/50 disabled:opacity-60"
                                                >
                                                    <option value="">-- Choose --</option>
                                                    {(examTitlesByLevel[entry.level] || []).map((title) => (
                                                        <option key={title} value={title}>{title}</option>
                                                    ))}
                                                </select>
                                            </div>
                                            <div className="space-y-1.5">
                                                <label className="text-sm font-semibold text-black">Result</label>
                                                <input
                                                    type="text"
                                                    value={entry.result}
                                                    onChange={(e) => handleEducationChange(index, "result", e.target.value)}
                                                    placeholder="e.g. 4.5 out of 5 / First Division"
                                                    className="h-12 w-full rounded-lg bg-gray-100 px-4 outline-none ring ring-brand-primary/50"
                                                />
                                            </div>
                                            <div className="space-y-1.5">
                                                <label className="text-sm font-semibold text-black">Concentration/Major/Group</label>
                                                <select
                                                    value={entry.concentration}
                                                    onChange={(e) => handleEducationChange(index, "concentration", e.target.value)}
                                                    className="h-12 w-full rounded-lg bg-gray-100 px-4 outline-none ring ring-brand-primary/50"
                                                >
                                                    <option value="">-- Select --</option>
                                                    {concentrationOptions.map((option) => (
                                                        <option key={option} value={option}>{option}</option>
                                                    ))}
                                                </select>
                                            </div>
                                            <div className="space-y-1.5">
                                                <label className="text-sm font-semibold text-black">Duration (Years)</label>
                                                <input
                                                    type="number"
                                                    min="0"
                                                    step="0.5"
                                                    value={entry.duration}
                                                    onChange={(e) => handleEducationChange(index, "duration", e.target.value)}
                                                    placeholder="Duration"
                                                    className="h-12 w-full rounded-lg bg-gray-100 px-4 outline-none ring ring-brand-primary/50"
                                                />
                                            </div>
                                            <div className="space-y-1.5">
                                                <label className="text-sm font-semibold text-black">Year of passing</label>
                                                <select
                                                    value={entry.passingYear}
                                                    onChange={(e) => handleEducationChange(index, "passingYear", e.target.value)}
                                                    className="h-12 w-full rounded-lg bg-gray-100 px-4 outline-none ring ring-brand-primary/50"
                                                >
                                                    <option value="">-- Choose --</option>
                                                    {Array.from(
                                                        { length: new Date().getFullYear() - 1964 },
                                                        (_, yearIndex) => new Date().getFullYear() - yearIndex,
                                                    ).map((year) => (
                                                        <option key={year} value={year}>{year}</option>
                                                    ))}
                                                </select>
                                            </div>
                                            <div className="space-y-1.5">
                                                <label className="text-sm font-semibold text-black">Board</label>
                                                <select
                                                    value={entry.board}
                                                    onChange={(e) => handleEducationChange(index, "board", e.target.value)}
                                                    className="h-12 w-full rounded-lg bg-gray-100 px-4 outline-none ring ring-brand-primary/50"
                                                >
                                                    <option value="">-- Choose --</option>
                                                    {educationBoards.map((board) => (
                                                        <option key={board} value={board}>{board}</option>
                                                    ))}
                                                </select>
                                            </div>
                                            <div className="space-y-1.5">
                                                <label className="text-sm font-semibold text-black">Institute Name</label>
                                                <input
                                                    type="text"
                                                    value={entry.instituteName}
                                                    onChange={(e) => handleEducationChange(index, "instituteName", e.target.value)}
                                                    placeholder="Name of the institution"
                                                    className="h-12 w-full rounded-lg bg-gray-100 px-4 outline-none ring ring-brand-primary/50"
                                                />
                                            </div>
                                        </div>
                                    </section>
                                ))}
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                <div className="space-y-2 md:col-span-2">
                                    <label className="text-lg font-semibold text-black">
                                        Preferred University
                                    </label>
                                    <div className="relative">
                                        <button
                                            ref={universityTriggerRef}
                                            type="button"
                                            aria-label="Preferred University"
                                            aria-haspopup="listbox"
                                            aria-expanded={isUniversityDropdownOpen}
                                            onClick={() => {
                                                cancelUniversityLoad();
                                                if (isUniversityDropdownOpen) {
                                                    setIsUniversityDropdownOpen(false);
                                                } else {
                                                    setUniversitySearch("");
                                                    setActiveUniversityIndex(-1);
                                                    setVisibleUniversityCount(20);
                                                    setIsUniversityDropdownOpen(true);
                                                }
                                            }}
                                            onKeyDown={(e) => {
                                                if (e.key === "ArrowDown") {
                                                    e.preventDefault();
                                                    cancelUniversityLoad();
                                                    setUniversitySearch("");
                                                    setActiveUniversityIndex(-1);
                                                    setVisibleUniversityCount(20);
                                                    setIsUniversityDropdownOpen(true);
                                                }
                                            }}
                                            disabled={!formData.preferred_country}
                                            className="flex h-12 w-full items-center gap-3 rounded-lg border border-slate-300 bg-white px-4 text-left text-slate-800 shadow-sm outline-none transition hover:border-slate-400 focus:border-brand-primary focus:ring-4 focus:ring-brand-primary/10 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:opacity-70"
                                        >
                                            <Search
                                                aria-hidden="true"
                                                className="h-4 w-4 shrink-0 text-slate-400"
                                            />
                                            <span
                                                className={`min-w-0 flex-1 truncate ${
                                                    formData.preferred_university
                                                        ? "text-slate-800"
                                                        : "text-slate-400"
                                                }`}
                                            >
                                                {formData.preferred_university === "help_me"
                                                    ? "Help Me To Decide"
                                                    : formData.preferred_university ||
                                                      (formData.preferred_country
                                                          ? "Search or select a university"
                                                          : "Select Country First")}
                                            </span>
                                            {isUniversityDropdownOpen ? (
                                                <ChevronUp
                                                    aria-hidden="true"
                                                    className="h-4 w-4 shrink-0 text-slate-500"
                                                />
                                            ) : (
                                                <ChevronDown
                                                    aria-hidden="true"
                                                    className="h-4 w-4 shrink-0 text-slate-500"
                                                />
                                            )}
                                        </button>
                                        {isUniversityDropdownOpen &&
                                            formData.preferred_country && (
                                                <div className="absolute bottom-full z-30 mb-2 w-full overflow-hidden rounded-xl border border-slate-200 bg-white shadow-[0_14px_36px_rgba(15,23,42,0.18)]">
                                                    <div className="border-b border-slate-100 p-3">
                                                        <div className="relative">
                                                            <Search
                                                                aria-hidden="true"
                                                                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                                                            />
                                                            <input
                                                                ref={universitySearchInputRef}
                                                                type="search"
                                                                role="combobox"
                                                                aria-label="Search universities"
                                                                aria-required="true"
                                                                aria-autocomplete="list"
                                                                aria-expanded="true"
                                                                aria-controls="preferred-university-options"
                                                                aria-activedescendant={
                                                                    universityOptions[
                                                                        activeUniversityIndex
                                                                    ]
                                                                        ? `preferred-university-option-${activeUniversityIndex}`
                                                                        : undefined
                                                                }
                                                                autoComplete="off"
                                                                value={universitySearch}
                                                                onChange={(e) => {
                                                                    cancelUniversityLoad();
                                                                    setUniversitySearch(
                                                                        e.target.value,
                                                                    );
                                                                    setActiveUniversityIndex(-1);
                                                                    setVisibleUniversityCount(20);
                                                                }}
                                                                onKeyDown={(e) => {
                                                                    if (e.key === "Escape") {
                                                                        cancelUniversityLoad();
                                                                        setIsUniversityDropdownOpen(
                                                                            false,
                                                                        );
                                                                        universityTriggerRef.current?.focus();
                                                                    } else if (
                                                                        e.key === "ArrowDown"
                                                                    ) {
                                                                        e.preventDefault();
                                                                        const nextIndex =
                                                                            Math.min(
                                                                                activeUniversityIndex +
                                                                                    1,
                                                                                Math.max(
                                                                                    universityOptions.length -
                                                                                        1,
                                                                                    0,
                                                                                ),
                                                                            );
                                                                        setActiveUniversityIndex(
                                                                            nextIndex,
                                                                        );
                                                                        if (
                                                                            nextIndex >=
                                                                            visibleUniversityCount
                                                                        ) {
                                                                            setVisibleUniversityCount(
                                                                                Math.min(
                                                                                    (Math.floor(
                                                                                        nextIndex /
                                                                                            20,
                                                                                    ) +
                                                                                        1) *
                                                                                        20,
                                                                                    universityOptions.length,
                                                                                ),
                                                                            );
                                                                        }
                                                                    } else if (
                                                                        e.key === "ArrowUp"
                                                                    ) {
                                                                        e.preventDefault();
                                                                        setActiveUniversityIndex(
                                                                            (index) =>
                                                                                Math.max(
                                                                                    index - 1,
                                                                                    0,
                                                                                ),
                                                                        );
                                                                    } else if (e.key === "Enter") {
                                                                        e.preventDefault();
                                                                        const activeOption =
                                                                            universityOptions[
                                                                                activeUniversityIndex
                                                                            ];
                                                                        if (activeOption) {
                                                                            selectUniversity(
                                                                                activeOption,
                                                                            );
                                                                        }
                                                                    }
                                                                }}
                                                                onBlur={() =>
                                                                    {
                                                                        cancelUniversityLoad();
                                                                        setIsUniversityDropdownOpen(
                                                                            false,
                                                                        );
                                                                    }
                                                                }
                                                                placeholder="Search universities..."
                                                                className="h-11 w-full rounded-lg border border-slate-200 bg-slate-50 pl-10 pr-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-brand-primary focus:bg-white focus:ring-4 focus:ring-brand-primary/10"
                                                            />
                                                        </div>
                                                        <div className="mt-3 flex items-center justify-between gap-3 px-1">
                                                            <div>
                                                                <p className="text-sm font-semibold text-slate-800">
                                                                    Choose a university
                                                                </p>
                                                                <p className="mt-0.5 text-xs text-slate-500">
                                                                    Select from the list below
                                                                </p>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <ul
                                                        ref={universityListRef}
                                                        id="preferred-university-options"
                                                        role="listbox"
                                                        className="max-h-60 overflow-y-auto p-1.5"
                                                    >
                                                        {visibleUniversityOptions.map((option, index) => {
                                                            const optionId =
                                                                getBackendId(option.university);
                                                            const isSelected =
                                                                option.value === "help_me"
                                                                    ? formData.preferred_university ===
                                                                      "help_me"
                                                                    : selectedUniversityId
                                                                      ? String(optionId) ===
                                                                        selectedUniversityId
                                                                      : option.value ===
                                                                        formData.preferred_university;
                                                            const isActive =
                                                                index === activeUniversityIndex;

                                                            return (
                                                                <li
                                                                    key={option.key}
                                                                    id={`preferred-university-option-${index}`}
                                                                    role="option"
                                                                    aria-selected={isSelected}
                                                                    onMouseEnter={() =>
                                                                        setActiveUniversityIndex(index)
                                                                    }
                                                                    onMouseDown={(e) =>
                                                                        e.preventDefault()
                                                                    }
                                                                    onClick={() =>
                                                                        selectUniversity(option)
                                                                    }
                                                                    className={`my-0.5 flex cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors ${
                                                                        isActive
                                                                            ? "bg-brand-primary text-white shadow-sm"
                                                                            : isSelected
                                                                              ? "bg-brand-primary/10 font-semibold text-brand-primary"
                                                                              : "text-slate-700 hover:bg-slate-50"
                                                                    }`}
                                                                >
                                                                    <span className="min-w-0 flex-1">
                                                                        <span className="block truncate">
                                                                            {option.label}
                                                                        </span>
                                                                        {option.countryName && (
                                                                            <span
                                                                                className={`mt-0.5 block truncate text-xs ${
                                                                                    isActive
                                                                                        ? "text-white/75"
                                                                                        : "text-slate-500"
                                                                                }`}
                                                                            >
                                                                                {option.countryName}
                                                                            </span>
                                                                        )}
                                                                    </span>
                                                                    {isSelected && (
                                                                        <Check
                                                                            aria-hidden="true"
                                                                            className="h-4 w-4 shrink-0"
                                                                        />
                                                                    )}
                                                                </li>
                                                            );
                                                        })}
                                                        {universityOptions.length === 0 && (
                                                            <li
                                                                role="option"
                                                                aria-disabled="true"
                                                                aria-selected="false"
                                                                className="px-3 py-4 text-center text-sm text-slate-500"
                                                            >
                                                                No universities match your search.
                                                            </li>
                                                        )}
                                                        {visibleUniversityCount <
                                                            universityOptions.length && (
                                                            <li
                                                                ref={universityLoadMoreRef}
                                                                aria-hidden="true"
                                                                className="px-3 py-3 text-center text-xs text-slate-400"
                                                            >
                                                                {isLoadingMoreUniversities ? (
                                                                    <span className="inline-flex items-center gap-2">
                                                                        <Loader2 className="h-4 w-4 animate-spin text-brand-primary" />
                                                                        Loading next 20 universities...
                                                                    </span>
                                                                ) : (
                                                                    <>
                                                                        Showing{" "}
                                                                        {visibleUniversityOptions.length} of{" "}
                                                                        {universityOptions.length}; scroll for more
                                                                    </>
                                                                )}
                                                            </li>
                                                        )}
                                                    </ul>
                                                </div>
                                            )}
                                    </div>
                                </div>
                            <div className="space-y-2 md:col-span-2">
                                <label className="text-lg font-semibold text-black">
                                    Preferred Course
                                </label>
                                <div className="relative">
                                    <select
                                        value={formData.preferred_course}
                                        onChange={(e) =>
                                            setFormData({
                                                ...formData,
                                                preferred_course:
                                                    e.target.value,
                                            })
                                        }
                                        disabled={
                                            !formData.preferred_university
                                        }
                                        className={`px-4 w-full h-12 outline-none ring ring-brand-primary/50 bg-gray-100 rounded-lg appearance-none cursor-pointer ${
                                            !formData.preferred_university
                                                ? "opacity-60 cursor-not-allowed"
                                                : ""
                                        }`}
                                        required
                                    >
                                        <option value="" disabled>
                                            {formData.preferred_university
                                                ? "Select Preferred Course"
                                                : "Select University First"}
                                        </option>
                                        {availableCourses.map((courseName) => (
                                            <option
                                                key={courseName}
                                                value={courseName}
                                            >
                                                {courseName}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                            </div>

                                </>
                            )}
                            {currentStep === 4 && (
                                <>
                            <h3 className="text-lg font-bold text-[#25345e]">Photo &amp; Others</h3>
                            <div className="grid gap-4 rounded-xl border border-slate-200 p-4 md:grid-cols-[1fr_1.2fr]">
                                <div className="space-y-2">
                                    <label htmlFor="captcha-entry" className="text-sm font-semibold text-black">
                                        Verification Code <span className="text-red-500">*</span>
                                    </label>
                                    <div className="flex gap-2">
                                        <div
                                            aria-label={`Verification code: ${captchaCode}`}
                                            className="flex h-12 flex-1 select-none items-center justify-center overflow-hidden rounded-lg border border-slate-300 bg-slate-100"
                                        >
                                            <span className="font-serif text-xl font-black italic tracking-[0.3em] text-rose-500 line-through decoration-slate-500">
                                                {captchaCode}
                                            </span>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setCaptchaCode(createCaptchaCode());
                                                setCaptchaEntry("");
                                                setCaptchaError("");
                                            }}
                                            aria-label="Refresh verification code"
                                            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-slate-300 text-slate-600 transition hover:bg-slate-100"
                                        >
                                            <RefreshCw size={18} />
                                        </button>
                                    </div>
                                    <input
                                        id="captcha-entry"
                                        type="text"
                                        autoComplete="off"
                                        value={captchaEntry}
                                        onChange={(e) => {
                                            setCaptchaEntry(e.target.value);
                                            setCaptchaError("");
                                        }}
                                        placeholder="Enter verification code"
                                        aria-invalid={Boolean(captchaError)}
                                        aria-describedby={captchaError ? "captcha-error" : undefined}
                                        className="h-12 w-full rounded-lg bg-gray-100 px-4 outline-none ring ring-brand-primary/50"
                                    />
                                    {captchaError && (
                                        <p id="captcha-error" role="alert" className="text-sm text-red-600">
                                            {captchaError}
                                        </p>
                                    )}
                                </div>
                                <div className="space-y-2">
                                    <label htmlFor="profile-photo" className="text-sm font-semibold text-black">
                                        Choose Profile Photo or Document
                                    </label>
                                    <input
                                        id="profile-photo"
                                        ref={profilePhotoInputRef}
                                        type="file"
                                        accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.webp"
                                        onChange={(e) => {
                                            const file = e.target.files?.[0] || null;
                                            if (file && file.size > 5 * 1024 * 1024) {
                                                e.target.value = "";
                                                setProfilePhoto(null);
                                                setToast({
                                                    type: "error",
                                                    message: "The profile photo or document must be 5 MB or smaller.",
                                                });
                                                return;
                                            }
                                            setProfilePhoto(file);
                                        }}
                                        className="block h-12 w-full rounded-lg border border-slate-200 bg-gray-50 p-2 text-sm"
                                    />
                                    <p className="text-sm text-slate-500">
                                        {profilePhoto?.name || "No file chosen"}
                                    </p>
                                </div>
                            </div>
                            <h4 className="font-semibold text-[#25345e]">Appointment Preferences</h4>
                            {/* Preferred Date with Auto Slot Fetch */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                <div className="space-y-2">
                                    <label className="text-lg font-semibold text-black">
                                        Preferred Date <span className="text-red-500">*</span>
                                    </label>
                                    <div className="relative">
                                        <input
                                            type="date"
                                            value={formData.preferred_date}
                                            onChange={(e) =>
                                                setFormData({
                                                    ...formData,
                                                    preferred_date: e.target.value,
                                                })
                                            }
                                            min={new Date().toISOString().split('T')[0]}
                                            className="px-4 w-full py-2 outline-none ring ring-brand-primary/50 bg-gray-100 rounded-lg"
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-lg font-semibold text-black">
                                        Preferred Time <span className="text-red-500">*</span>
                                    </label>
                                    <div className="relative">
                                        <select
                                            value={selectedSlotId}
                                            onChange={handleSlotSelect}
                                            disabled={!formData.preferred_date || isLoadingSlots || availableSlots.length === 0}
                                            className={`px-4 w-full h-12 outline-none ring ring-brand-primary/50 bg-gray-100 rounded-lg appearance-none cursor-pointer ${
                                                !formData.preferred_date || isLoadingSlots || availableSlots.length === 0
                                                    ? "opacity-60 cursor-not-allowed"
                                                    : ""
                                            }`}
                                            required
                                        >
                                            <option value="" disabled>
                                                {isLoadingSlots ? "Loading slots..." : 
                                                 !formData.preferred_date ? "Select date first" :
                                                 availableSlots.length === 0 ? "No slots available" : 
                                                 "Select time slot"}
                                            </option>
                                            {availableSlots.map((slot) => {
                                                const slotId = slot.id || slot._id;
                                                const startTime = slot.start_time || slot.startTime || slot.time || slot.slot_time;
                                                const endTime = slot.end_time || slot.endTime;
                                                const timeDisplay = endTime ? `${startTime} - ${endTime}` : startTime;
                                                
                                                return (
                                                    <option key={slotId} value={slotId}>
                                                        {timeDisplay}
                                                    </option>
                                                );
                                            })}
                                        </select>
                                    </div>
                                    {isLoadingSlots && (
                                        <p className="text-sm text-gray-500 mt-1 flex items-center gap-2">
                                            <Loader2 className="w-4 h-4 animate-spin" />
                                            Loading slots...
                                        </p>
                                    )}
                                   
                                </div>
                            </div>
                                </>
                            )}

                            <div className={`flex gap-3 pt-4 ${currentStep === 1 ? "justify-end" : "justify-between"}`}>
                                {currentStep > 1 && (
                                    <button
                                        type="button"
                                        onClick={handlePreviousStep}
                                        className="rounded-lg border border-slate-300 px-6 py-3 font-semibold text-slate-700 transition hover:bg-slate-50"
                                    >
                                        Back
                                    </button>
                                )}
                                {currentStep < 4 ? (
                                    <button
                                        type="button"
                                        onClick={handleNextStep}
                                        className="rounded-lg bg-brand-primary px-7 py-3 font-semibold text-white shadow-md transition hover:bg-brand-accent"
                                    >
                                        Continue
                                    </button>
                                ) : (
                                    <button
                                        type="submit"
                                        disabled={isSubmitting || !formData.preferred_date || !formData.preferred_time}
                                        className={`flex w-full items-center justify-center gap-2 rounded-xl bg-brand-primary py-4 font-bold uppercase tracking-wider text-white shadow-lg transition-all duration-200 hover:bg-brand-accent ${
                                            isSubmitting || !formData.preferred_date || !formData.preferred_time
                                                ? "cursor-not-allowed opacity-75"
                                                : "cursor-pointer"
                                        }`}
                                    >
                                        {isSubmitting ? (
                                            <>
                                                <Loader2 className="h-5 w-5 animate-spin" />
                                                Processing...
                                            </>
                                        ) : (
                                            "Apply Now"
                                        )}
                                    </button>
                                )}
                            </div>
                        </form>
                    </div>
                </div>
            </div>

            <section
                aria-label="Scholarship consultation"
                className="relative mx-auto mt-8 max-w-7xl overflow-hidden rounded-2xl bg-brand-primary"
            >
                <div className="grid items-center lg:grid-cols-[0.75fr_1.25fr]">
                    <div className="relative min-h-[280px] bg-[#eaf4ff] md:min-h-[340px]">
                        <Image
                            src="/images/consultation-illustration.png"
                            alt="Student receiving scholarship consultation"
                            fill
                            sizes="(max-width: 1024px) 100vw, 42vw"
                            className="object-contain object-center"
                        />
                    </div>

                    <div className="px-6 py-10 text-center text-white md:px-10 md:py-12 lg:px-12 lg:text-left">
                        <h2 className="text-3xl font-bold leading-tight md:text-4xl">
                            Not Enough Finances? Register Now For Abroad University Scholarship!
                        </h2>
                        <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-white/85 md:text-lg lg:mx-0">
                            We always let our students take advantage of study-abroad scholarship opportunities.
                            Our team knows how to help you get a scholarship. Get in touch with experts to start
                            your application today!
                        </p>
                        <button
                            type="button"
                            onClick={() => setIsConsultationModalOpen(true)}
                            className="mt-7 inline-flex rounded-lg bg-white px-7 py-3.5 font-bold text-brand-primary shadow-lg transition hover:-translate-y-0.5 hover:bg-brand-secondary"
                        >
                            Book Appointment Now
                        </button>
                    </div>
                </div>
            </section>

            <ConsultBookingModal
                isOpen={isConsultationModalOpen}
                onClose={() => setIsConsultationModalOpen(false)}
            />

            {/* Booking Modal - Success message only in modal */}
            {showBookingModal && (
                <div className="fixed inset-0 z-99999 flex items-center justify-center p-4 bg-black/30 backdrop-blur-sm transition-opacity duration-300">
                    <div
                        className="absolute inset-0 cursor-pointer"
                        onClick={closeModal}
                    ></div>

                    <div className="relative w-full max-w-2xl bg-white text-gray-900 border border-gray-200 rounded-3xl overflow-hidden shadow-2xl z-10 transform scale-100 transition-all duration-300 max-h-[90vh] flex flex-col">
                        <div className="relative p-6 border-b border-brand-primary/20 bg-(--nav-background) text-white flex justify-between items-center shrink-0">
                            <div>
                                <span className="text-2xl font-bold text-white">PECEDU Global</span>
                                <h2 className="text-lg font-medium">Book Consultation</h2>
                            </div>
                            <button
                                onClick={closeModal}
                                className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition cursor-pointer"
                                aria-label="Close modal"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <div className="overflow-y-scroll scroll-none p-6 md:p-8 flex-1 scrollbar-thin bg-white text-gray-900">
                            {bookingStep === 'success' ? (
                                <div className="flex flex-col items-center justify-center py-12 text-center">
                                    <div className="bg-emerald-50 p-4 rounded-full mb-6 animate-bounce">
                                        <CheckCircle className="w-16 h-16 text-emerald-500" />
                                    </div>
                                    <h3 className="text-2xl font-bold text-gray-900 mb-2">
                                        Application & Booking Successful!
                                    </h3>
                                    <p className="text-gray-600 max-w-md mb-8">
                                        Thank you for choosing PECEDU Global,{" "}
                                        <span className="font-semibold">{formData.first_name} {formData.last_name}</span>! 
                                        Your application has been submitted and consultation booked for{" "}
                                        <span className="font-semibold">{bookingData.preferredDate}</span>{" "}
                                        at{" "}
                                        <span className="font-semibold">{bookingData.preferredTime}</span>.
                                    </p>
                                    <button
                                        onClick={closeModal}
                                        className="px-8 py-3 bg-brand-accent hover:bg-brand-primary text-white font-semibold rounded-xl transition duration-300 shadow-md cursor-pointer"
                                    >
                                        Close
                                    </button>
                                </div>
                            ) : (
                                <div className="space-y-6">
                                    <div className="bg-gray-50 p-4 rounded-xl">
                                        <h4 className="text-sm font-semibold text-gray-700 mb-3">Booking Summary</h4>
                                        <div className="space-y-2 text-sm">
                                            <div className="flex justify-between">
                                                <span className="text-gray-500">Name:</span>
                                                <span className="font-medium">{formData.first_name} {formData.last_name}</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-gray-500">Email:</span>
                                                <span className="font-medium">{formData.email}</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-gray-500">Phone:</span>
                                                <span className="font-medium">{formData.phone}</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-gray-500">Date:</span>
                                                <span className="font-medium">{bookingData.preferredDate}</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-gray-500">Time:</span>
                                                <span className="font-medium">{bookingData.preferredTime}</span>
                                            </div>
                                            {formData.preferred_university && (
                                                <div className="flex justify-between">
                                                    <span className="text-gray-500">University:</span>
                                                    <span className="font-medium">{formData.preferred_university}</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={handleFinalSubmit}
                                        disabled={isSubmitting}
                                        className={`w-full bg-brand-primary hover:bg-brand-accent text-white font-semibold py-4 rounded-xl shadow-lg transition-all duration-200 uppercase tracking-wider flex justify-center items-center ${
                                            isSubmitting ? "opacity-70 cursor-not-allowed" : "cursor-pointer"
                                        }`}
                                    >
                                        {isSubmitting ? (
                                            <>
                                                <Loader2 className="w-5 h-5 animate-spin mr-2" />
                                                Submitting...
                                            </>
                                        ) : (
                                            "Confirm & Apply"
                                        )}
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Toast Notification - Only for errors, not success */}
            {toast && toast.type === 'error' && (
                <div
                    className={`fixed bottom-5 right-5 z-50 p-4 rounded-xl shadow-2xl flex items-center gap-3 text-white border transition-all duration-300 transform translate-y-0 bg-red-600 border-red-500`}
                >
                    <X className="w-6 h-6 shrink-0" />
                    <div>
                        <p className="font-semibold text-sm">{toast.message}</p>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ApplicationForm;