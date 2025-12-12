export async function decodeVinHelper(vin: string) {
  try {
    const apiUrl = `https://vpic.nhtsa.dot.gov/api/vehicles/decodevin/${vin}?format=json`;

    const response = await fetch(apiUrl);

    // Check if the response was successful.
    if (!response.ok) {
      throw new Error(`Error fetching data: ${response.statusText}`);
    }

    const data = await response.json();

    // Check if the VIN was successfully decoded.
    if (data.Results && data.Results.length > 0) {
      // Helper function to find a specific detail from the results array.
      const getDetail = (variableName: string) => {
        const result = data.Results.find((item: any) => item.Variable === variableName);
        return result ? result.Value : null;
      };

      // Extract the relevant vehicle details.
      const vehicleDetails = {
        vin,
        make: getDetail('Make'),
        model: getDetail('Model'),
        modelYear: getDetail('Model Year'),
        driveType: getDetail('Drive Type'),
        manufacturerName: getDetail('Manufacturer Name'),
        vehicleType: getDetail('Vehicle Type'),
        engineCylinders: getDetail('Engine Cylinders'),
        fuelTypePrimary: getDetail('Fuel Type - Primary'),
      };

      return vehicleDetails;
    } else {
      // If no results are found, throw a specific error.
      return {};
    }
  } catch (e) {
    console.log(e);
    return {};
  }
  // Define the VIN decoding API endpoint.
}